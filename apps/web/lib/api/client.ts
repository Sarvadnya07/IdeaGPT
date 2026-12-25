"use client";

import { useAuth } from "@clerk/nextjs";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useMemo } from "react";
import { toast } from "sonner";

import { ApiErrorPayload, normalizeApiError } from "./errors";
import { readDevTestToken } from "./dev-token";
import { getApiBaseUrl, getApiConfigErrorMessage } from "./base-url";

export type { ApiErrorPayload };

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

    instance.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiErrorPayload>) => {
        toast.error(normalizeApiError(error).message);
        return Promise.reject(error);
      },
    );

    return instance;
  }, [getToken]);

  return client;
}
