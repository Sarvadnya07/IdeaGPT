"use client";


import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useProjects } from "../../../../../hooks/useProjects";
import { useEvaluationHistory } from "../../../../../hooks/useEvaluationHistory";
import { useIdea } from "../../../../../hooks/useIdea";
import { useEvaluationComparison } from "../../../../../hooks/useEvaluationComparison";
import { EvaluationComparisonView } from "../../../../../components/evaluation/EvaluationComparisonView";

import {
  ChevronLeft,
  History,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Zap,
  ExternalLink,
  BarChart3,
  GitCompare,
} from "lucide-react";

const STATUS_CONFIG: Record<
  string,
  { color: string; icon: React.ComponentType<any>; label: string }
> = {
  COMPLETED: {
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    icon: CheckCircle2,
    label: "Completed",
  },
  FAILED: {
    color: "text-red-400 bg-red-500/10 border-red-500/20",
    icon: AlertTriangle,
    label: "Failed",
  },
  RUNNING: {
    color: "text-primary bg-primary/10 border-primary/20",
    icon: Zap,
    label: "Running",
  },
  PENDING: {
    color: "text-muted-foreground bg-secondary border-border",
    icon: Clock,
    label: "Pending",
  },
  QUEUED: {
    color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    icon: Clock,
    label: "Queued",
  },
  CANCELLED: {
    color: "text-muted-foreground/70 bg-secondary border-border",
    icon: AlertTriangle,
    label: "Cancelled",
  },
};

export default function EvaluationHistoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab");
  const aParam = searchParams.get("a");
  const bParam = searchParams.get("b");

  const [activeTab, setActiveTab] = useState<"timeline" | "compare">(
    tabParam === "compare" ? "compare" : "timeline"
  );
  const [selectedA, setSelectedA] = useState<string | null>(aParam);
  const [selectedB, setSelectedB] = useState<string | null>(bParam);

  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];
  const currentProject = projects.find((p) => p.slug === slug);

  const { ideasQuery } = useIdea(currentProject?.id || null);
  const ideaId = ideasQuery.data?.[0]?.id || null;

  const {
    data: history,
    isLoading: isHistoryLoading,
    isError,
    refetch,
  } = useEvaluationHistory(ideaId);
  const isLoading =
    projectsQuery.isLoading || ideasQuery.isLoading || isHistoryLoading;

  // Sync state with URL params on initial load or popstate
  useEffect(() => {
    if (tabParam === "compare") {
      setActiveTab("compare");
    } else {
      setActiveTab("timeline");
    }
    if (aParam) setSelectedA(aParam);
    if (bParam) setSelectedB(bParam);
  }, [tabParam, aParam, bParam]);

  // Auto-select latest two completed runs if in compare mode and none selected
  useEffect(() => {
    if (activeTab === "compare" && history && history.length >= 2) {
      const completed = history.filter((h) => h.status === "COMPLETED");
      if (completed.length >= 2) {
        if (!selectedA && !selectedB) {
          // A is older baseline, B is newer run
          const newA = completed[1].id;
          const newB = completed[0].id;
          setSelectedA(newA);
          setSelectedB(newB);
          updateUrl("compare", newA, newB);
        }
      }
    }
  }, [activeTab, history, selectedA, selectedB]);

  const updateUrl = (
    tab: "timeline" | "compare",
    aId: string | null,
    bId: string | null
  ) => {
    const params = new URLSearchParams();
    if (tab === "compare") {
      params.set("tab", "compare");
      if (aId) params.set("a", aId);
      if (bId) params.set("b", bId);
    }
    const queryStr = params.toString();
    router.replace(
      `/projects/${slug}/history${queryStr ? `?${queryStr}` : ""}`,
      { scroll: false }
    );
  };

  const handleTabChange = (tab: "timeline" | "compare") => {
    setActiveTab(tab);
    updateUrl(tab, selectedA, selectedB);
  };

  const handleSelectA = (id: string) => {
    setSelectedA(id);
    updateUrl("compare", id, selectedB);
  };

  const handleSelectB = (id: string) => {
    setSelectedB(id);
    updateUrl("compare", selectedA, id);
  };

  const handleQuickCompare = (targetId: string) => {
    const completed = (history || []).filter((h) => h.status === "COMPLETED");
    const otherRun = completed.find((h) => h.id !== targetId);
    const newA = targetId;
    const newB = otherRun ? otherRun.id : null;
    setSelectedA(newA);
    setSelectedB(newB);
    setActiveTab("compare");
    updateUrl("compare", newA, newB);
  };

  const comparisonQuery = useEvaluationComparison(ideaId, selectedA, selectedB);

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href={`/projects/${slug}/analysis`}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm font-medium mb-3 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Analysis
          </Link>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <History className="w-5 h-5" />
            </div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">
              Evaluation History
            </h1>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            All evaluation runs for{" "}
            <span className="text-foreground/90 font-semibold">
              {currentProject?.title || "this project"}
            </span>
            .
          </p>
        </div>

        {/* Action buttons & Tab Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Evaluation history views"
            className="bg-card border border-border p-1 rounded-xl flex items-center gap-1"
          >
            <button
              type="button"
              data-testid="tab-timeline"
              aria-pressed={activeTab === "timeline"}
              onClick={() => handleTabChange("timeline")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "timeline"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Timeline History
            </button>
            <button
              type="button"
              data-testid="tab-compare"
              aria-pressed={activeTab === "compare"}
              onClick={() => handleTabChange("compare")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "compare"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              Compare Runs
            </button>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-foreground/90 bg-card border border-border hover:bg-secondary rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* VIEW: COMPARE RUNS */}
      {activeTab === "compare" && (
        <EvaluationComparisonView
          runs={(history || []).map((h) => ({
            id: h.id,
            status: h.status,
            created_at: h.created_at,
            score: (h as any).score ?? (h as any).result_payload?.score ?? null,
            provider: h.provider,
            model: h.model,
            evaluation_type: h.evaluation_type,
          }))}
          selectedA={selectedA}
          selectedB={selectedB}
          onSelectA={handleSelectA}
          onSelectB={handleSelectB}
          comparison={comparisonQuery.data}
          isLoading={comparisonQuery.isLoading}
          isError={comparisonQuery.isError}
          error={comparisonQuery.error}
        />
      )}

      {/* VIEW: TIMELINE HISTORY */}
      {activeTab === "timeline" && (
        <>
          {isLoading ? (
            <div role="status" className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <span className="sr-only">Loading evaluation history...</span>
            </div>
          ) : isError ? (
            <div role="alert" className="bg-destructive/10 border border-destructive/30 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-destructive">
                Unable to load evaluation history.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : !history || history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-card border border-border/50 rounded-2xl">
              <History className="w-12 h-12 text-muted-foreground/60 mb-4" />
              <h3 className="text-lg font-bold text-foreground mb-2">
                No Evaluation History
              </h3>
              <p className="text-muted-foreground text-sm text-center max-w-xs">
                Submit your idea for analysis to generate the first evaluation.
              </p>
              <Link
                href={`/projects/${slug}/analysis`}
                className="mt-6 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Start Analysis
              </Link>
            </div>
          ) : (
            <div className="relative pl-6 border-l border-border space-y-6 ml-3">
              {history.map((evaluation, idx) => {
                const cfg =
                  STATUS_CONFIG[evaluation.status] || STATUS_CONFIG.PENDING;
                const StatusIcon = cfg.icon;
                const date = new Date(evaluation.created_at);
                const isLatest = idx === 0;
                const evalScore =
                  (evaluation as any).score ??
                  (evaluation as any).result_payload?.score ??
                  null;

                return (
                  <div key={evaluation.id} className="relative">
                    {/* Timeline dot */}
                    <span className="absolute -left-[31px] top-4 flex items-center justify-center w-[14px] h-[14px] rounded-full bg-background border border-border">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          evaluation.status === "COMPLETED"
                            ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                            : evaluation.status === "FAILED"
                            ? "bg-red-500"
                            : evaluation.status === "RUNNING"
                            ? "bg-primary animate-pulse"
                            : "bg-secondary"
                        }`}
                      />
                    </span>

                    {/* Card */}
                    <div
                      className={`bg-card border rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-all hover:border-border ${
                        isLatest ? "border-primary/30" : "border-border/60"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            {isLatest && (
                              <span className="text-[9px] font-bold bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded uppercase tracking-widest">
                                Latest
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-widest border ${cfg.color}`}
                            >
                              <StatusIcon className="w-3 h-3" />
                              {cfg.label}
                            </span>
                            {evaluation.evaluation_type && (
                              <span className="text-[9px] font-bold text-muted-foreground bg-card border border-border px-2 py-0.5 rounded uppercase tracking-widest">
                                {evaluation.evaluation_type}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-6 text-xs font-medium text-muted-foreground">
                            <div>
                              <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest block mb-0.5">
                                Date
                              </span>
                              <span className="text-foreground/90">
                                {date.toLocaleDateString()}{" "}
                                {date.toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            {evaluation.provider && (
                              <div>
                                <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest block mb-0.5">
                                  Provider
                                </span>
                                <span className="text-foreground/90">
                                  {evaluation.provider}
                                </span>
                              </div>
                            )}
                            {evaluation.duration_ms && (
                              <div>
                                <span className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-widest block mb-0.5">
                                  Duration
                                </span>
                                <span className="text-foreground/90">
                                  {evaluation.duration_ms}ms
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 flex-wrap">
                          {evalScore !== undefined && evalScore !== null && (
                            <div className="w-14 h-14 rounded-full border-4 border-primary/60 flex items-center justify-center bg-primary/5">
                              <span className="text-base font-black text-primary">
                                {evalScore}
                              </span>
                            </div>
                          )}
                          {evaluation.status === "COMPLETED" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleQuickCompare(evaluation.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-foreground/90 bg-card border border-border hover:bg-secondary rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <GitCompare className="w-3.5 h-3.5 text-primary" />
                                Compare
                              </button>
                              <Link
                                href={`/projects/${slug}/analysis?evaluationId=${evaluation.id}`}
                                className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary/80 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <BarChart3 className="w-4 h-4" />
                                View
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
