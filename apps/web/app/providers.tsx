"use client";

import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { ModalProvider } from "../providers/ModalProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            gcTime: 1000 * 60 * 15, // 15 minutes
            retry: 2,
            refetchOnWindowFocus: false,
          },
          mutations: {
            // Do not blindly retry non-idempotent mutations by default.
            retry: 0,
          },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <ModalProvider>
          {children}
          <Toaster
            theme="dark"
            position="top-right"
            closeButton
            richColors
          />
        </ModalProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
