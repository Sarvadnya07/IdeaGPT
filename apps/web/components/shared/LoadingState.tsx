import React from "react";
import { Loader2 } from "lucide-react";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center p-12 min-h-[50vh]"
    >
      <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" aria-hidden="true" />
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  );
}
