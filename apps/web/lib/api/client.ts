"use client";

import { useAuth } from "@clerk/nextjs";
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { useMemo } from "react";
import { toast } from "sonner";

import { ApiErrorPayload, isCanceledError, normalizeApiError } from "./errors";
import { readDevTestToken } from "./dev-token";
import { getApiBaseUrl, getApiConfigErrorMessage } from "./base-url";
import {
  computeRetryDelayMs,
  MAX_IDEMPOTENT_RETRIES,
  MAX_RETRY_ELAPSED_MS,
  RetryConfigMeta,
  shouldRetryRequest,
  sleepWithSignal,
} from "./retry";

export type { ApiErrorPayload };

export const WAKEUP_TOAST_ID = "ideagpt-backend-wakeup";

interface RetryableAxiosConfig
  extends InternalAxiosRequestConfig,
    Omit<RetryConfigMeta, "method" | "signal"> {}

export interface ApiToastAdapter {
  error: (message: string, opts?: { id?: string }) => unknown;
  loading: (message: string, opts?: { id?: string }) => unknown;
  dismiss: (id?: string) => unknown;
}

export interface ResponseInterceptorOptions {
  toastAdapter?: ApiToastAdapter;
  sleep?: (ms: number, signal?: RetryConfigMeta["signal"]) => Promise<void>;
  maxRetries?: number;
  baseDelayMs?: number;
  maxJitterMs?: number;
  maxElapsedMs?: number;
}

/**
 * Attach bounded cold-start retry and deduplicated error toast handling to an
 * Axios instance. Exported for deterministic unit testing with mock adapters.
 */
export function attachResponseInterceptor(
  instance: AxiosInstance,
  options?: ResponseInterceptorOptions,
) {
  const toaster: ApiToastAdapter = options?.toastAdapter ?? toast;
  const sleep = options?.sleep ?? sleepWithSignal;
  const maxRetries = options?.maxRetries ?? MAX_IDEMPOTENT_RETRIES;
  const maxElapsedMs = options?.maxElapsedMs ?? MAX_RETRY_ELAPSED_MS;

  return instance.interceptors.response.use(
    (response) => {
      const cfg = response.config as RetryableAxiosConfig | undefined;
      if (cfg?._retryCount && cfg._retryCount > 0) {
        toaster.dismiss(WAKEUP_TOAST_ID);
      }
      return response;
    },
    async (error: AxiosError<ApiErrorPayload>) => {
      const config = error.config as RetryableAxiosConfig | undefined;

      // Explicit cancellations (AbortController / axios cancel) must never
      // retry or trigger misleading connectivity error toasts.
      if (isCanceledError(error) || config?.signal?.aborted) {
        if (config?._retryCount && config._retryCount > 0) {
          toaster.dismiss(WAKEUP_TOAST_ID);
        }
        return Promise.reject(error);
      }

      if (
        config &&
        shouldRetryRequest(error, config, {
          maxRetries,
          maxElapsedMs,
        })
      ) {
        const now = Date.now();
        if (typeof config._retryStartedAt !== "number") {
          config._retryStartedAt = now;
        }
        const elapsedMs = now - config._retryStartedAt;
        const remainingMs = Math.max(0, maxElapsedMs - elapsedMs);
        const currentAttempt = config._retryCount ?? 0;
        config._retryCount = currentAttempt + 1;

        const delayMs = computeRetryDelayMs(currentAttempt, {
          baseDelayMs: options?.baseDelayMs,
          maxJitterMs: options?.maxJitterMs,
          maxRemainingMs: remainingMs,
        });

        toaster.loading(
          "Backend is waking up — retrying request automatically…",
          { id: WAKEUP_TOAST_ID },
        );

        try {
          await sleep(delayMs, config.signal as RetryConfigMeta["signal"]);
        } catch (cancelErr) {
          toaster.dismiss(WAKEUP_TOAST_ID);
          return Promise.reject(cancelErr);
        }

        if (config.signal?.aborted) {
          toaster.dismiss(WAKEUP_TOAST_ID);
          return Promise.reject(error);
        }

        return instance.request(config);
      }

      if (config?._retryCount && config._retryCount > 0) {
        toaster.dismiss(WAKEUP_TOAST_ID);
      }

      const normalized = normalizeApiError(error, { method: config?.method });
      const toastId = `ideagpt-api-error-${normalized.kind ?? "unknown"}`;
      toaster.error(normalized.message, { id: toastId });
      return Promise.reject(error);
    },
  );
}

export function useApiClient() {
  const { getToken } = useAuth();

  const client = useMemo(() => {
    const baseURL = getApiBaseUrl();
    const instance = axios.create({
      baseURL,
      timeout: 45000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    instance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        if (!config.baseURL && !/^https?:\/\//i.test(config.url || "")) {
          return Promise.reject(new Error(getApiConfigErrorMessage()));
        }
        try {
          let token = await getToken();
          if (!token) {
            // Development/E2E only — hard-disabled in production builds.
            token = readDevTestToken();
          }
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.error("Failed to fetch Clerk token", error);
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    attachResponseInterceptor(instance);

    return instance;
  }, [getToken]);

  return client;
}
