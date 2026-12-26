/**
 * Bounded exponential-backoff retry policy for safe/idempotent API requests.
 *
 * Designed specifically for transient cold-start failures (HTTP 502/503/504
 * and opaque CORS-blocked ERR_NETWORK responses from sleeping free-tier
 * hosts). Non-idempotent requests (POST/PATCH/PUT/DELETE) and canceled/aborted
 * requests are NEVER retried.
 */

import { isIdempotentMethod, isRetryableNetworkFailure } from "./errors";

export const MAX_IDEMPOTENT_RETRIES = 2;
export const BASE_RETRY_DELAY_MS = 1000;
export const MAX_RETRY_JITTER_MS = 250;
export const MAX_RETRY_ELAPSED_MS = 12000;

export interface RetryConfigMeta {
  method?: string;
  signal?: { aborted?: boolean; addEventListener?: AbortSignal["addEventListener"]; removeEventListener?: AbortSignal["removeEventListener"] };
  _retryCount?: number;
  _retryStartedAt?: number;
}

export interface RetryPolicyOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  maxJitterMs?: number;
  maxElapsedMs?: number;
  now?: number;
}

export function computeRetryDelayMs(
  retryAttemptIndex: number,
  options?: {
    baseDelayMs?: number;
    maxJitterMs?: number;
    maxRemainingMs?: number;
    random?: () => number;
  },
): number {
  const base = Math.max(0, options?.baseDelayMs ?? BASE_RETRY_DELAY_MS);
  const maxJitter = Math.max(0, options?.maxJitterMs ?? MAX_RETRY_JITTER_MS);
  const rand = options?.random ?? Math.random;
  const clampedRand = Math.min(1, Math.max(0, rand()));
  const exponential = base * Math.pow(2, Math.max(0, retryAttemptIndex));
  const jitter = Math.floor(clampedRand * maxJitter);
  const delay = exponential + jitter;
  if (typeof options?.maxRemainingMs === "number") {
    return Math.max(0, Math.min(delay, options.maxRemainingMs));
  }
  return delay;
}

export function shouldRetryRequest(
  error: unknown,
  config: RetryConfigMeta | undefined,
  options?: RetryPolicyOptions,
): boolean {
  if (!config || !isIdempotentMethod(config.method)) {
    return false;
  }

  if (config.signal?.aborted === true) {
    return false;
  }

  if (!isRetryableNetworkFailure(error)) {
    return false;
  }

  const maxRetries = options?.maxRetries ?? MAX_IDEMPOTENT_RETRIES;
  const maxElapsedMs = options?.maxElapsedMs ?? MAX_RETRY_ELAPSED_MS;
  const currentRetryCount = config._retryCount ?? 0;

  if (currentRetryCount >= maxRetries) {
    return false;
  }

  if (typeof config._retryStartedAt === "number") {
    const now = options?.now ?? Date.now();
    if (now - config._retryStartedAt >= maxElapsedMs) {
      return false;
    }
  }

  return true;
}

export function createCanceledError(message = "Request canceled."): Error & {
  code: string;
  name: string;
} {
  const err = new Error(message) as Error & { code: string; name: string };
  err.name = "CanceledError";
  err.code = "ERR_CANCELED";
  return err;
}

/**
 * Wait for `ms` milliseconds while honoring an optional AbortSignal.
 * Cleans up both the timer and the abort listener on completion or abort.
 */
export function sleepWithSignal(
  ms: number,
  signal?: RetryConfigMeta["signal"],
): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createCanceledError());
  }

  return new Promise<void>((resolve, reject) => {
    const safeMs = Math.max(0, ms);
    const onAbort = () => {
      clearTimeout(timer);
      signal?.removeEventListener?.("abort", onAbort);
      reject(createCanceledError());
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener?.("abort", onAbort);
      resolve();
    }, safeMs);

    signal?.addEventListener?.("abort", onAbort, { once: true });
  });
}
