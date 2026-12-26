import axios, { AxiosAdapter, AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { describe, expect, it, vi, afterEach } from "vitest";

import {
  ApiToastAdapter,
  attachResponseInterceptor,
  WAKEUP_TOAST_ID,
} from "../lib/api/client";
import {
  isIdempotentMethod,
  isRetryableNetworkFailure,
  normalizeApiError,
} from "../lib/api/errors";
import { computeRetryDelayMs, shouldRetryRequest, sleepWithSignal } from "../lib/api/retry";

function makeToast() {
  return {
    error: vi.fn<ApiToastAdapter["error"]>(),
    loading: vi.fn<ApiToastAdapter["loading"]>(),
    dismiss: vi.fn<ApiToastAdapter["dismiss"]>(),
  };
}

function makeHttpError(
  config: InternalAxiosRequestConfig,
  status: number,
  data?: unknown,
): AxiosError {
  const response: AxiosResponse = {
    data: data ?? {},
    status,
    statusText: String(status),
    headers: {},
    config,
  };
  return new AxiosError(`Request failed with status code ${status}`, "ERR_BAD_RESPONSE", config, undefined, response);
}

function makeNetworkError(
  config: InternalAxiosRequestConfig,
  code: string = "ERR_NETWORK",
): AxiosError {
  return new AxiosError("Network Error", code, config, undefined, undefined);
}

function createClientWithAdapter(
  adapter: AxiosAdapter,
  toastAdapter: ApiToastAdapter,
) {
  const instance = axios.create({
    baseURL: "https://ideagpt-api-prod.onrender.com/api/v1",
    adapter,
  });
  attachResponseInterceptor(instance, {
    toastAdapter,
    sleep: async () => {},
    maxRetries: 2,
    baseDelayMs: 10,
    maxJitterMs: 5,
    maxElapsedMs: 12000,
  });
  return instance;
}

describe("DEF-07 bounded idempotent retry & error classification", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retries GET on HTTP 502 and recovers cleanly", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      if (calls === 1) throw makeHttpError(config, 502);
      return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
    };

    const client = createClientWithAdapter(adapter, toast);
    const res = await client.get("/projects/");

    expect(res.data).toEqual({ ok: true });
    expect(calls).toBe(2);
    expect(toast.loading).toHaveBeenCalledTimes(1);
    expect(toast.loading).toHaveBeenCalledWith(expect.any(String), { id: WAKEUP_TOAST_ID });
    expect(toast.dismiss).toHaveBeenCalledWith(WAKEUP_TOAST_ID);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("retries GET on repeated HTTP 503 and exhausts after 2 retries (3 total calls)", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw makeHttpError(config, 503);
    };

    const client = createClientWithAdapter(adapter, toast);
    await expect(client.get("/projects/")).rejects.toThrow();

    expect(calls).toBe(3);
    expect(toast.loading).toHaveBeenCalledTimes(2);
    // Stable toast ID prevents stacking duplicate wakeup toasts.
    for (const call of toast.loading.mock.calls) {
      expect(call[1]).toEqual({ id: WAKEUP_TOAST_ID });
    }
    expect(toast.dismiss).toHaveBeenCalledWith(WAKEUP_TOAST_ID);
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringContaining("waking up"),
      { id: "ideagpt-api-error-gateway_cold_start" },
    );
  });

  it("retries OPTIONS on opaque ERR_NETWORK (CORS-blocked cold start) and recovers", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      if (calls === 1) throw makeNetworkError(config, "ERR_NETWORK");
      return { data: {}, status: 204, statusText: "No Content", headers: {}, config };
    };

    const client = createClientWithAdapter(adapter, toast);
    const res = await client.options("/projects/");

    expect(res.status).toBe(204);
    expect(calls).toBe(2);
    expect(toast.dismiss).toHaveBeenCalledWith(WAKEUP_TOAST_ID);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("exhausts retries on repeated opaque CORS-blocked OPTIONS ERR_NETWORK", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw makeNetworkError(config, "ERR_NETWORK");
    };

    const client = createClientWithAdapter(adapter, toast);
    await expect(client.options("/projects/")).rejects.toThrow();

    expect(calls).toBe(3);
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringContaining("waking up"),
      { id: "ideagpt-api-error-network" },
    );
  });

  it.each(["post", "patch", "put", "delete"] as const)(
    "NEVER retries non-idempotent %s requests on network or 502 errors",
    async (method) => {
      let calls = 0;
      const toast = makeToast();
      const adapter: AxiosAdapter = async (config) => {
        calls += 1;
        throw makeNetworkError(config, "ERR_NETWORK");
      };

      const client = createClientWithAdapter(adapter, toast);
      await expect(client[method]("/projects/")).rejects.toThrow();

      expect(calls).toBe(1);
      expect(toast.loading).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(toast.error.mock.calls[0][0]).toContain("verify");
    },
  );

  it.each(["ECONNABORTED", "ETIMEDOUT"])(
    "classifies %s as timeout and does not retry",
    async (code) => {
      let calls = 0;
      const toast = makeToast();
      const adapter: AxiosAdapter = async (config) => {
        calls += 1;
        throw makeNetworkError(config, code);
      };

      const client = createClientWithAdapter(adapter, toast);
      await expect(client.get("/projects/")).rejects.toThrow();

      expect(calls).toBe(1);
      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("timed out"),
        { id: "ideagpt-api-error-timeout" },
      );
    },
  );

  it.each([401, 403, 404, 422, 500])(
    "does NOT retry HTTP %i responses",
    async (status) => {
      let calls = 0;
      const toast = makeToast();
      const adapter: AxiosAdapter = async (config) => {
        calls += 1;
        throw makeHttpError(config, status);
      };

      const client = createClientWithAdapter(adapter, toast);
      await expect(client.get("/projects/")).rejects.toThrow();

      expect(calls).toBe(1);
      expect(toast.loading).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledTimes(1);
    },
  );

  it("enforces maxElapsedMs total retry duration cap", () => {
    const err = { code: "ERR_NETWORK" };
    expect(
      shouldRetryRequest(
        err,
        { method: "GET", _retryCount: 1, _retryStartedAt: 1000 },
        { maxRetries: 2, maxElapsedMs: 12000, now: 13001 },
      ),
    ).toBe(false);
    expect(
      shouldRetryRequest(
        err,
        { method: "GET", _retryCount: 1, _retryStartedAt: 1000 },
        { maxRetries: 2, maxElapsedMs: 12000, now: 5000 },
      ),
    ).toBe(true);
  });

  it("computes bounded exponential backoff with jitter", () => {
    expect(
      computeRetryDelayMs(0, { baseDelayMs: 1000, maxJitterMs: 250, random: () => 0 }),
    ).toBe(1000);
    expect(
      computeRetryDelayMs(1, { baseDelayMs: 1000, maxJitterMs: 250, random: () => 0.5 }),
    ).toBe(2125);
  });

  it("identifies offline state and skips retry", () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    try {
      const err = { code: "ERR_NETWORK" };
      expect(isRetryableNetworkFailure(err)).toBe(false);
      expect(normalizeApiError(err, { method: "GET" }).kind).toBe("offline");
    } finally {
      Object.defineProperty(navigator, "onLine", { value: true, configurable: true });
    }
  });

  it("exposes strict idempotent method detection", () => {
    expect(isIdempotentMethod("GET")).toBe(true);
    expect(isIdempotentMethod("head")).toBe(true);
    expect(isIdempotentMethod("OPTIONS")).toBe(true);
    expect(isIdempotentMethod("POST")).toBe(false);
    expect(isIdempotentMethod("PATCH")).toBe(false);
    expect(isIdempotentMethod("PUT")).toBe(false);
    expect(isIdempotentMethod("DELETE")).toBe(false);
    expect(isIdempotentMethod(undefined)).toBe(false);
  });

  it("retries GET on HTTP 504 and HEAD on HTTP 502 and preserves Authorization header", async () => {
    let getCalls = 0;
    let headCalls = 0;
    const seenAuth: Array<string | undefined> = [];
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      seenAuth.push(String(config.headers?.Authorization ?? ""));
      if (config.method?.toLowerCase() === "get") {
        getCalls += 1;
        if (getCalls === 1) throw makeHttpError(config, 504);
        return { data: { ok: true }, status: 200, statusText: "OK", headers: {}, config };
      }
      headCalls += 1;
      if (headCalls === 1) throw makeHttpError(config, 502);
      return { data: {}, status: 200, statusText: "OK", headers: {}, config };
    };

    const client = createClientWithAdapter(adapter, toast);
    await client.get("/projects/", { headers: { Authorization: "Bearer test-jwt" } });
    await client.head("/projects/", { headers: { Authorization: "Bearer head-jwt" } });

    expect(getCalls).toBe(2);
    expect(headCalls).toBe(2);
    expect(seenAuth).toEqual([
      "Bearer test-jwt",
      "Bearer test-jwt",
      "Bearer head-jwt",
      "Bearer head-jwt",
    ]);
  });

  it("does NOT retry HTTP 400 or missing/unknown HTTP methods", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw makeHttpError(config, 400, { detail: "Bad request" });
    };
    const client = createClientWithAdapter(adapter, toast);
    await expect(client.get("/projects/")).rejects.toThrow();
    expect(calls).toBe(1);
    expect(shouldRetryRequest({ code: "ERR_NETWORK" }, { method: undefined })).toBe(false);
    expect(shouldRetryRequest({ code: "ERR_NETWORK" }, { method: "TRACE" })).toBe(false);
  });

  it("does NOT retry explicitly canceled requests and suppresses error toast", async () => {
    let calls = 0;
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      calls += 1;
      throw makeNetworkError(config, "ERR_CANCELED");
    };
    const client = createClientWithAdapter(adapter, toast);
    await expect(client.get("/projects/")).rejects.toThrow();
    expect(calls).toBe(1);
    expect(toast.loading).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("aborts immediately during backoff timer, cleans up, and does not re-send", async () => {
    vi.useFakeTimers();
    try {
      let calls = 0;
      const toast = makeToast();
      const controller = new AbortController();
      const instance = axios.create({
        baseURL: "https://ideagpt-api-prod.onrender.com/api/v1",
        adapter: async (config) => {
          calls += 1;
          throw makeHttpError(config, 502);
        },
      });
      let resolveSleepEntered!: () => void;
      const sleepEntered = new Promise<void>((resolve) => {
        resolveSleepEntered = resolve;
      });
      attachResponseInterceptor(instance, {
        toastAdapter: toast,
        sleep: (ms, signal) => {
          resolveSleepEntered();
          return sleepWithSignal(ms, signal);
        },
        maxRetries: 2,
        baseDelayMs: 5000,
        maxJitterMs: 0,
        maxElapsedMs: 12000,
      });

      const pending = instance.get("/projects/", { signal: controller.signal });
      await sleepEntered;
      controller.abort();

      await expect(pending).rejects.toThrow();
      expect(calls).toBe(1);
      expect(toast.dismiss).toHaveBeenCalledWith(WAKEUP_TOAST_ID);
      expect(toast.error).not.toHaveBeenCalled();
      // Advancing timers must not trigger any lingering retry.
      await vi.advanceTimersByTimeAsync(10000);
      expect(calls).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps retry counters isolated between concurrent requests", async () => {
    const counts = new Map<string, number>();
    const toast = makeToast();
    const adapter: AxiosAdapter = async (config) => {
      const key = String(config.url);
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      if (next === 1) throw makeHttpError(config, 502);
      return { data: { url: key }, status: 200, statusText: "OK", headers: {}, config };
    };
    const client = createClientWithAdapter(adapter, toast);
    const [a, b] = await Promise.all([client.get("/one"), client.get("/two")]);
    expect(a.data).toEqual({ url: "/one" });
    expect(b.data).toEqual({ url: "/two" });
    expect(counts.get("/one")).toBe(2);
    expect(counts.get("/two")).toBe(2);
  });

  it("clamps backoff delay to remaining elapsed budget and rejects negative values", () => {
    expect(
      computeRetryDelayMs(2, {
        baseDelayMs: 2000,
        maxJitterMs: 250,
        maxRemainingMs: 750,
        random: () => 1,
      }),
    ).toBe(750);
    expect(
      computeRetryDelayMs(-1, {
        baseDelayMs: -500,
        maxJitterMs: -100,
        random: () => -0.5,
      }),
    ).toBe(0);
  });
});
