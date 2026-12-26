/**
 * Framework-free API error normalisation.
 *
 * Pulled out of the Axios response interceptor so the error→message policy is
 * a pure function: it can be unit tested without React, Clerk, or a live
 * client, and the interceptor stays a thin "show a toast" shim.
 */

import { getApiBaseUrl, getApiConfigErrorMessage } from "./base-url";

/** A single field-level validation failure from the backend 422 contract. */
export interface ApiValidationIssue {
  name: string;
  reason: string;
  type?: string;
}

/** The structured error body the API returns (RFC-7807-shaped). */
export interface ApiErrorPayload {
  title?: string;
  status?: number;
  error?: string;
  code?: string;
  detail?: string | Array<{ msg?: string } | string>;
  invalid_params?: ApiValidationIssue[];
}

/** Normalized failure classification for retry and UX decisions. */
export type ApiErrorKind =
  | "auth"
  | "forbidden"
  | "validation"
  | "rate_limit"
  | "not_found"
  | "gateway_cold_start"
  | "timeout"
  | "canceled"
  | "offline"
  | "network"
  | "server"
  | "unknown";

/** A normalized, UI-ready description of a failed request. */
export interface NormalizedApiError {
  status?: number;
  /** Semantic category for retry and toast deduplication logic. */
  kind?: ApiErrorKind;
  /** Message suitable for display to the user. */
  message: string;
  /** True when the request never received a valid application response. */
  isNetworkError: boolean;
  /** Raw structured payload when present, for callers needing more detail. */
  payload?: ApiErrorPayload;
}

const IDEMPOTENT_HTTP_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Only safe/idempotent methods are eligible for automatic retry.
 * State-changing operations (POST, PATCH, PUT, DELETE) are never auto-retried.
 */
export function isIdempotentMethod(method?: string): boolean {
  if (!method) return false;
  return IDEMPOTENT_HTTP_METHODS.has(method.toUpperCase());
}

export function isCanceledError(error: unknown): boolean {
  const axiosLike = error as {
    code?: string;
    name?: string;
    __CANCEL__?: boolean;
    config?: { signal?: { aborted?: boolean } };
  } | null;

  if (!axiosLike || typeof axiosLike !== "object") {
    return false;
  }

  return (
    axiosLike.__CANCEL__ === true ||
    axiosLike.code === "ERR_CANCELED" ||
    axiosLike.name === "CanceledError" ||
    axiosLike.name === "AbortError" ||
    axiosLike.config?.signal?.aborted === true
  );
}

/**
 * Determine whether an error represents a transient cold-start or opaque
 * network failure that is safe to retry for idempotent methods.
 *
 * Note: browser JS cannot read HTTP status codes on CORS-blocked proxy 502s;
 * those surface as Axios ERR_NETWORK with `response === undefined`.
 */
export function isRetryableNetworkFailure(error: unknown): boolean {
  const axiosLike = error as {
    code?: string;
    response?: { status?: number };
    config?: { method?: string; signal?: { aborted?: boolean } };
  } | null;

  if (!axiosLike || typeof axiosLike !== "object") {
    return false;
  }

  if (isCanceledError(error)) {
    return false;
  }

  const status = axiosLike.response?.status;
  if (typeof status === "number") {
    return status === 502 || status === 503 || status === 504;
  }

  if (axiosLike.code === "ECONNABORTED" || axiosLike.code === "ETIMEDOUT") {
    return false;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }

  return axiosLike.code === "ERR_NETWORK" || !axiosLike.response;
}

function extractServerMessage(detail: ApiErrorPayload["detail"]): string | undefined {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail)) {
    const parts = detail
      .map((entry) => {
        if (typeof entry === "string") return entry;
        if (entry && typeof entry.msg === "string") return entry.msg;
        return undefined;
      })
      .filter((part): part is string => Boolean(part && part.trim()));
    if (parts.length > 0) {
      return parts.join(", ");
    }
  }
  return undefined;
}

/**
 * Derive the user-facing message and metadata for any caught request error.
 *
 * Accepts `unknown` so it is safe to call from a catch block without a cast.
 */
export function normalizeApiError(
  error: unknown,
  options?: { method?: string },
): NormalizedApiError {
  const axiosLike = error as {
    code?: string;
    config?: { method?: string };
    response?: { status?: number; data?: ApiErrorPayload };
  } | null;

  const status = axiosLike?.response?.status;
  const payload = axiosLike?.response?.data;
  const code = axiosLike?.code;
  const method = options?.method ?? axiosLike?.config?.method;
  const isMutation = Boolean(method) && !isIdempotentMethod(method);
  const serverMessage =
    extractServerMessage(payload?.detail) ??
    (typeof payload?.error === "string" ? payload.error : undefined);

  // 401 and 403 are NOT the same problem (PRODUCT-01 P-12). Re-authenticating
  // cannot resolve an authorization denial, so telling a user to "log in again"
  // on a 403 sends them into a loop and hides a genuine access refusal.
  if (status === 401) {
    return {
      status,
      kind: "auth",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "Your session has expired. Please sign in again.",
    };
  }
  if (status === 403) {
    return {
      status,
      kind: "forbidden",
      payload,
      isNetworkError: false,
      message:
        serverMessage ??
        "You do not have access to this resource. It may belong to another account.",
    };
  }
  if (status === 429) {
    return {
      status,
      kind: "rate_limit",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "Rate limit or quota exceeded. Please wait a moment.",
    };
  }
  if (status === 404) {
    return {
      status,
      kind: "not_found",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "Resource not found.",
    };
  }
  if (status === 422) {
    return {
      status,
      kind: "validation",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "Validation error in submitted data.",
    };
  }
  if (status === 502 || status === 503 || status === 504) {
    return {
      status,
      kind: "gateway_cold_start",
      payload,
      isNetworkError: true,
      message:
        serverMessage ??
        (isMutation
          ? "The backend service was waking up or temporarily unavailable. Please verify whether your change was saved before retrying."
          : "The backend service is waking up or temporarily unavailable. Please wait a few seconds and retry."),
    };
  }
  if (typeof status === "number" && status >= 500) {
    return {
      status,
      kind: "server",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "Internal Server Error. Our team has been notified.",
    };
  }
  if (axiosLike?.response) {
    return {
      status,
      kind: "unknown",
      payload,
      isNetworkError: false,
      message: serverMessage ?? "An unexpected network error occurred.",
    };
  }
  if (isCanceledError(error)) {
    return {
      kind: "canceled",
      isNetworkError: false,
      message: "Request canceled.",
    };
  }
  if (code === "ECONNABORTED" || code === "ETIMEDOUT") {
    return {
      kind: "timeout",
      isNetworkError: true,
      message: isMutation
        ? "The request timed out before confirmation was received. Please verify whether your change was saved before retrying."
        : "The request timed out while waiting for the backend server. Please try again in a moment.",
    };
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return {
      kind: "offline",
      isNetworkError: true,
      message: "You appear to be offline. Please check your internet connection and try again.",
    };
  }
  const configuredBaseUrl = getApiBaseUrl();
  if (!configuredBaseUrl) {
    return {
      kind: "network",
      isNetworkError: true,
      message: getApiConfigErrorMessage(),
    };
  }
  return {
    kind: "network",
    isNetworkError: true,
    message: isMutation
      ? `Cannot connect to API server at ${configuredBaseUrl}. Because this request may have been received before the connection dropped, please verify its status before retrying.`
      : `Cannot connect to API server at ${configuredBaseUrl}. The service may be waking up or temporarily unavailable — please wait a few seconds and try again.`,
  };
}
