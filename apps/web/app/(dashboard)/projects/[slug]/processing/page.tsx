"use client";

import React, { useEffect } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { useEvaluationPolling } from "../../../../../hooks/useEvaluationPolling";
import { Loader2, AlertTriangle, RefreshCcw, CheckCircle2 } from "lucide-react";

export default function ProcessingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { slug } = useParams();

  const jobId = searchParams.get("jobId");
  const { statusQuery, retryMutation } = useEvaluationPolling(jobId || null);

  const rawStatus = statusQuery.data?.status?.toLowerCase();
  const status =
    rawStatus === "pending"
      ? "queued"
      : rawStatus === "running"
        ? "processing"
        : rawStatus;

  useEffect(() => {
    if (status !== "completed") return;
    // Redirect to results dashboard
    const timer = setTimeout(() => {
      router.push(`/projects/${slug}/analysis`);
    }, 1500);
    return () => clearTimeout(timer);
  }, [status, router, slug]);

  if (!jobId) {
    return (
      <div className="p-8 text-center space-y-2">
        <h1 className="text-xl font-semibold text-foreground">No Job ID provided</h1>
        <p className="text-sm text-muted-foreground">
          Return to the analysis page to start an evaluation.
        </p>
      </div>
    );
  }

  const isFailed = status === "failed" || status === "cancelled";

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8">
      {!isFailed && status !== "completed" && (
        <div className="relative flex items-center justify-center w-32 h-32">
          <div className="absolute inset-0 border-t-2 border-primary rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-r-2 border-purple-500 rounded-full animate-spin direction-reverse"></div>
          <Loader2 className="w-8 h-8 text-primary animate-pulse" />
        </div>
      )}

      {status === "completed" && (
        <div className="w-32 h-32 bg-emerald-500/10 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
        </div>
      )}

      {isFailed && (
        <div className="w-32 h-32 bg-red-500/10 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-16 h-16 text-red-500" />
        </div>
      )}

      <div className="text-center space-y-3" role="status" aria-live="polite">
        <h2 className="text-2xl font-bold text-foreground capitalize">
          {!status && "Loading evaluation status..."}
          {status === "queued" && "Waiting in Queue..."}
          {status === "processing" && "AI is Evaluating Your Idea..."}
          {status === "completed" && "Evaluation Complete!"}
          {isFailed && "Evaluation Failed"}
        </h2>

        <p className="text-muted-foreground max-w-md mx-auto">
          {status === "queued" &&
            "Your request has been received and is waiting for an available worker."}
          {status === "processing" &&
            "Our AI models are analyzing your market fit, generating competitive analysis, and grading potential."}
          {status === "completed" &&
            "Redirecting to your comprehensive report..."}
          {isFailed &&
            (statusQuery.data?.error_message ||
              "An unknown error occurred during generation.")}
        </p>
      </div>

      {isFailed && (
        <button
          type="button"
          onClick={() => retryMutation.mutate()}
          disabled={retryMutation.isPending}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-lg font-bold transition-colors shadow-lg disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <RefreshCcw
            className={`w-4 h-4 ${retryMutation.isPending ? "animate-spin" : ""}`}
          />
          Retry Evaluation
        </button>
      )}
    </div>
  );
}
