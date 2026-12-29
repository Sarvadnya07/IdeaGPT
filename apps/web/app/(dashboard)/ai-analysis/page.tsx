"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useProjects } from "../../../hooks/useProjects";
import { useIdeaSubmission } from "../../../hooks/useIdeaSubmission";
import { useAIProviders } from "../../../hooks/useAIProviders";
import { useAITask, useCreateAITask } from "../../../hooks/useAITask";
import { useApiClient } from "@/lib/api/client";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  BrainCircuit,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Folder,
  Plus,
  Cpu,
  RefreshCw,
  Search,
  Globe,
  Shield,
  Layers,
  Sparkles,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { EvidenceBadge } from "@/components/research/EvidenceBadge";
import { ConfidenceIndicator } from "@/components/research/ConfidenceIndicator";
import { CitationsDrawer } from "@/components/research/CitationsDrawer";
import { ResearchStatusBanner } from "@/components/research/ResearchStatusBanner";

interface EvaluationPayload {
  id: string;
  status: string;
  score?: number;
  result_payload?: {
    score?: number;
    strengths?: string[];
    weaknesses?: string[];
    architecture_breakdown?: string;
    dimensions?: {
      innovation?: number;
      market_potential?: number;
      technical_feasibility?: number;
      business_viability?: number;
      scalability?: number;
      execution_complexity?: number;
      competitive_differentiation?: number;
    };
  };
}

function AIAnalysisContent() {
  const api = useApiClient();
  const searchParams = useSearchParams();
  const incomingIdea = searchParams.get("idea")?.trim() || "";
  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedProvider, setSelectedProvider] = useState<string>("auto");
  const [selectedModel, setSelectedModel] = useState<string>("default");
  const [activeTab, setActiveTab] = useState<
    "evaluation" | "market" | "competitors" | "risks"
  >("evaluation");

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const createTaskMutation = useCreateAITask();
  const { task, status: taskStatus } = useAITask(activeTaskId);

  const {
    providers,
    models,
    isLoading: isProvidersLoading,
    isError: isProvidersError,
    refetchProviders,
  } = useAIProviders();

  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : null);
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const { ideasListQuery } = useIdeaSubmission(activeProjectId);
  const ideas = ideasListQuery.data || [];
  const latestIdea = ideas.length > 0 ? ideas[0] : null;

  // Query evaluations for selected project
  const evaluationsQuery = useQuery({
    queryKey: ["projectEvaluations", activeProjectId],
    queryFn: async () => {
      if (!activeProjectId) return [];
      const res = await api.get<EvaluationPayload[]>(
        `/projects/${activeProjectId}/evaluations`,
      );
      return res.data;
    },
    enabled: !!activeProjectId,
  });

  const evaluations = evaluationsQuery.data || [];
  const completedEval =
    evaluations.find((e) => e.status === "COMPLETED") || evaluations[0];
  const evalResult = completedEval?.result_payload;

  // Grounded Market Analysis Mutation
  const marketResearchMutation = useMutation({
    mutationFn: async () => {
      if (!latestIdea) return null;
      const res = await api.post("/ai/market-grounded", {
        title: latestIdea.title,
        industry: latestIdea.industry || "Technology",
        problem_statement: latestIdea.problem_statement || latestIdea.title,
        target_audience: latestIdea.target_users || "Founders",
        provider: selectedProvider,
        model: selectedModel,
      });
      return res.data;
    },
  });

  // Grounded Competitor Analysis Mutation
  const competitorResearchMutation = useMutation({
    mutationFn: async () => {
      if (!latestIdea) return null;
      const res = await api.post("/ai/competitors-grounded", {
        title: latestIdea.title,
        industry: latestIdea.industry || "Technology",
        solution_description:
          latestIdea.solution_description || latestIdea.title,
        provider: selectedProvider,
        model: selectedModel,
      });
      return res.data;
    },
  });

  // Grounded Risk Analysis Mutation
  const riskResearchMutation = useMutation({
    mutationFn: async () => {
      if (!latestIdea) return null;
      const res = await api.post("/ai/risks-grounded", {
        title: latestIdea.title,
        industry: latestIdea.industry || "Technology",
        tech_depth: "High",
        provider: selectedProvider,
        model: selectedModel,
      });
      return res.data;
    },
  });

  // Automatically refetch evaluations when background task finishes
  React.useEffect(() => {
    if (task?.status === "COMPLETED") {
      evaluationsQuery.refetch();
    }
  }, [task?.status]);

  const handleStartTask = async () => {
    if (!latestIdea || !activeProjectId) return;
    setTaskError(null);
    try {
      const res = await createTaskMutation.mutateAsync({
        provider: selectedProvider,
        model: selectedModel,
        idea_id: latestIdea.id,
        project_id: activeProjectId,
        input_payload: { prompt: `Analyze idea: ${latestIdea.title}` },
        idempotency_key: `idea-eval-${latestIdea.id}-${selectedProvider}-${selectedModel}-${Date.now()}`,
      });
      setActiveTaskId(res.id);
      toast.success("AI evaluation task queued.");
    } catch (e) {
      console.error("Failed to enqueue AI task:", e);
      setTaskError("Failed to start the AI task. Please retry.");
    }
  };

  if (projectsQuery.isLoading || isProvidersLoading) {
    return (
      <div role="status" className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="sr-only">Loading projects and AI providers...</span>
      </div>
    );
  }

  if (projectsQuery.isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center py-24 border border-destructive/30 rounded-2xl bg-card text-center p-8 space-y-4 max-w-4xl mx-auto"
      >
        <AlertTriangle className="w-10 h-10 text-destructive" />
        <h3 className="text-xl font-bold text-foreground">
          Unable to load projects
        </h3>
        <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
          We could not load your projects. Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => projectsQuery.refetch()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4 max-w-4xl mx-auto">
        <Folder className="w-12 h-12 text-muted-foreground/60 mb-2" />
        <h3 className="text-xl font-bold text-foreground">No Projects Found</h3>
        <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
          You haven&apos;t created any projects yet. Create a project to begin
          your AI startup evaluations.
        </p>
        <Link
          href="/projects/new"
          className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition-all mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" /> Create First Project
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-4">
      {/* Incoming idea banner from landing page demo */}
      {incomingIdea && (
        <div className="rounded-xl bg-primary/5 border border-primary/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-foreground space-y-0.5 min-w-0">
            <span className="font-mono font-bold text-primary uppercase tracking-wider text-[10px]">
              Idea Prompt Carried Over
            </span>
            <p className="truncate font-medium">&ldquo;{incomingIdea}&rdquo;</p>
          </div>
          <Link
            href={
              activeProject
                ? `/projects/${activeProject.slug}/idea`
                : "/projects/new"
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {activeProject ? "Submit in Project" : "Create Project"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Header & Project Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/80 pb-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-3">
            <BrainCircuit className="w-7 h-7 text-primary" />
            AI Research & Intelligence Hub
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Evidence-grounded web research, market validation, and
            multi-provider AI evaluation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select project"
            value={activeProjectId || ""}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-card border border-border text-xs font-medium text-foreground rounded-xl px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Model & Routing Bar */}
      <div className="bg-card border border-border/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground font-medium">Provider:</span>
            <select
              aria-label="AI provider"
              value={selectedProvider}
              onChange={(e) => {
                setSelectedProvider(e.target.value);
                setSelectedModel("default");
              }}
              className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
            >
              <option value="auto">AUTO (Capability Router)</option>
              {providers
                .filter((p) => p.configured)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">Model:</span>
            <select
              aria-label="AI model"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono"
            >
              <option value="default">Default Active Model</option>
              {models
                .filter(
                  (m) =>
                    selectedProvider === "auto" ||
                    m.provider === selectedProvider,
                )
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.provider})
                  </option>
                ))}
            </select>
          </div>
        </div>

        {latestIdea && (
          <button
            type="button"
            onClick={handleStartTask}
            disabled={createTaskMutation.isPending || taskStatus === "RUNNING"}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {createTaskMutation.isPending || taskStatus === "RUNNING" ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Processing
                Task...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" /> Dispatch Async AI Task
              </>
            )}
          </button>
        )}
      </div>

      {isProvidersError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive flex flex-wrap items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Could not load AI provider configuration. Project analysis still uses the default router.
          </span>
          <button
            type="button"
            onClick={() => refetchProviders()}
            className="px-3 py-1 bg-secondary text-secondary-foreground rounded-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Retry providers
          </button>
        </div>
      )}

      {(taskError || taskStatus === "FAILED") && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {taskError ||
              task?.error_message ||
              "The AI evaluation task failed. Please retry."}
          </span>
        </div>
      )}

      {/* Module Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Analysis modules"
        className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-3"
        onKeyDown={(e) => {
          const order: Array<"evaluation" | "market" | "competitors" | "risks"> = [
            "evaluation",
            "market",
            "competitors",
            "risks",
          ];
          const currentIdx = order.indexOf(activeTab);
          if (e.key === "ArrowRight") {
            e.preventDefault();
            setActiveTab(order[(currentIdx + 1) % order.length]);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActiveTab(order[(currentIdx - 1 + order.length) % order.length]);
          } else if (e.key === "Home") {
            e.preventDefault();
            setActiveTab(order[0]);
          } else if (e.key === "End") {
            e.preventDefault();
            setActiveTab(order[order.length - 1]);
          }
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "evaluation"}
          onClick={() => setActiveTab("evaluation")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "evaluation"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card/60 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" aria-hidden="true" />
          AI Evaluation Core
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "market"}
          onClick={() => setActiveTab("market")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "market"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card/60 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          }`}
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          Grounded Market
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "competitors"}
          onClick={() => setActiveTab("competitors")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "competitors"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card/60 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          }`}
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          Grounded Competitors
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "risks"}
          onClick={() => setActiveTab("risks")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "risks"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-card/60 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
          }`}
        >
          <Shield className="w-3.5 h-3.5" aria-hidden="true" />
          Grounded Risks
        </button>
      </div>

      {/* TAB 1: Evaluation Core */}
      {activeTab === "evaluation" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {evaluationsQuery.isLoading ? (
            <div role="status" className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <span className="sr-only">Loading evaluation results...</span>
            </div>
          ) : evaluationsQuery.isError ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center py-20 border border-destructive/30 rounded-2xl bg-card text-center p-8 space-y-3"
            >
              <AlertTriangle className="w-8 h-8 text-destructive" />
              <p className="text-sm text-destructive">
                Unable to load evaluation results.
              </p>
              <button
                type="button"
                onClick={() => evaluationsQuery.refetch()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : !completedEval || !evalResult ? (
            <div className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
              <BrainCircuit className="w-12 h-12 text-muted-foreground/60 mb-2" />
              <h3 className="text-lg font-bold text-foreground">
                No Evaluation Results Yet
              </h3>
              <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
                Submit idea parameters for{" "}
                <span className="text-foreground font-medium">
                  {activeProject?.title}
                </span>{" "}
                to trigger evaluation.
              </p>
              {activeProject && (
                <Link
                  href={`/projects/${activeProject.slug}/idea`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Submit Idea for Evaluation
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-card border border-border/60 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    Overall Evaluation Score
                  </span>
                  <div className="text-3xl font-black text-foreground">
                    {typeof evalResult.score === "number" ? (
                      <>
                        {evalResult.score}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          / 100
                        </span>
                      </>
                    ) : (
                      "N/A"
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Synthesized from deterministic multi-dimensional scoring
                    rules.
                  </p>
                </div>
                <Link
                  href={`/projects/${activeProject?.slug}/analysis`}
                  className="flex items-center gap-2 px-4 py-2 bg-card border border-border hover:border-primary/40 text-xs font-bold text-foreground rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  View Full Interactive Report{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-emerald-900/30 p-6 rounded-2xl">
                  <h3 className="text-sm font-bold text-emerald-400 mb-4 flex items-center gap-2 uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4" /> Core Strengths
                  </h3>
                  <ul className="space-y-2 text-xs text-foreground/90">
                    {evalResult.strengths && evalResult.strengths.length > 0 ? (
                      evalResult.strengths.map((s, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-emerald-500">•</span> {s}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground italic">
                        No strengths recorded in this evaluation payload.
                      </li>
                    )}
                  </ul>
                </div>

                <div className="bg-card border border-red-900/30 p-6 rounded-2xl">
                  <h3 className="text-sm font-bold text-red-400 mb-4 flex items-center gap-2 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" /> Vulnerabilities &
                    Weaknesses
                  </h3>
                  <ul className="space-y-2 text-xs text-foreground/90">
                    {evalResult.weaknesses &&
                    evalResult.weaknesses.length > 0 ? (
                      evalResult.weaknesses.map((w, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-red-500">•</span> {w}
                        </li>
                      ))
                    ) : (
                      <li className="text-muted-foreground italic">
                        No weaknesses recorded in this evaluation payload.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Grounded Market Analysis */}
      {activeTab === "market" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Search className="w-5 h-5 text-emerald-400" />
              Evidence-Grounded Market Analysis
            </h3>
            <button
              type="button"
              onClick={() => marketResearchMutation.mutate()}
              disabled={marketResearchMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 text-xs font-semibold rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${marketResearchMutation.isPending ? "animate-spin" : ""}`}
              />
              Re-run Market Research
            </button>
          </div>

          {marketResearchMutation.isError && (
            <div role="alert" className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>Market research request failed. Please retry or check your provider configuration in Settings.</span>
            </div>
          )}

          {marketResearchMutation.isPending ? (
            <div role="status" className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              <p className="text-xs text-muted-foreground">
                Querying Tavily search index and validating sources...
              </p>
            </div>
          ) : marketResearchMutation.data ? (
            <div className="space-y-6">
              <ResearchStatusBanner
                status={marketResearchMutation.data.status}
                sourceCount={marketResearchMutation.data.citations?.length || 0}
              />

              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <div>
                    <h4 className="text-sm font-bold text-foreground">
                      Market Definition & Scope
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {marketResearchMutation.data.market_definition}
                    </p>
                  </div>
                  <ConfidenceIndicator
                    level={marketResearchMutation.data.overall_confidence}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-background border border-border/60 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      TAM (Total Addressable)
                    </span>
                    <div className="text-lg font-black text-emerald-400">
                      {marketResearchMutation.data.tam_estimate || "UNKNOWN"}
                    </div>
                    <EvidenceBadge type="ESTIMATE" />
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-border/60 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Target Segment
                    </span>
                    <div className="text-sm font-bold text-foreground truncate">
                      {marketResearchMutation.data.target_segment}
                    </div>
                    <EvidenceBadge type="INFERENCE" />
                  </div>

                  <div className="p-4 rounded-xl bg-background border border-border/60 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      Growth CAGR
                    </span>
                    <div className="text-lg font-black text-primary">
                      {marketResearchMutation.data.growth_cagr || "ESTIMATE"}
                    </div>
                    <EvidenceBadge type="FACT" />
                  </div>
                </div>

                {marketResearchMutation.data.key_market_drivers && (
                  <div className="pt-4 space-y-2">
                    <h5 className="text-xs font-bold text-foreground/90 uppercase tracking-wider">
                      Key Market Drivers
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {marketResearchMutation.data.key_market_drivers.map(
                        (d: string, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-card/40 border border-border/60 text-xs text-foreground/90 flex items-start gap-2"
                          >
                            <span className="text-emerald-400 font-bold">
                              •
                            </span>
                            <span>{d}</span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Citations Drawer */}
              <CitationsDrawer
                citations={marketResearchMutation.data.citations || []}
              />
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-border rounded-2xl">
              <p className="text-xs text-muted-foreground">
                Click &apos;Re-run Market Research&apos; to query real-time
                market data.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Grounded Competitor Analysis */}
      {activeTab === "competitors" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" />
              Evidence-Grounded Competitor Landscape
            </h3>
            <button
              type="button"
              onClick={() => competitorResearchMutation.mutate()}
              disabled={competitorResearchMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 text-xs font-semibold rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${competitorResearchMutation.isPending ? "animate-spin" : ""}`}
              />
              Re-run Competitor Intelligence
            </button>
          </div>

          {competitorResearchMutation.isError && (
            <div role="alert" className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>Competitor research request failed. Please retry or check your provider configuration in Settings.</span>
            </div>
          )}

          {competitorResearchMutation.isPending ? (
            <div role="status" className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-xs text-muted-foreground">
                Scanning competitive landscape and pricing models...
              </p>
            </div>
          ) : competitorResearchMutation.data ? (
            <div className="space-y-6">
              <ResearchStatusBanner
                status={competitorResearchMutation.data.status}
                sourceCount={
                  competitorResearchMutation.data.citations?.length || 0
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                    <Globe className="w-4 h-4" /> Direct Competitors
                  </h4>
                  <div className="space-y-3">
                    {(
                      competitorResearchMutation.data.direct_competitors || []
                    ).map((comp: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-background border border-border/60 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-foreground">
                            {comp.name}
                          </span>
                          <EvidenceBadge type="FACT" />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <strong>Gap:</strong> {comp.differentiation_gap}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Competitive Moat & Strategy
                  </h4>
                  <div className="p-4 rounded-xl bg-background border border-border/60 space-y-3 text-xs text-foreground/90">
                    <p>
                      <strong>Primary Defensibility Moat:</strong>{" "}
                      {competitorResearchMutation.data.competitive_moat}
                    </p>
                    <p>
                      <strong>Category Pricing:</strong>{" "}
                      {competitorResearchMutation.data.pricing_landscape}
                    </p>
                  </div>
                </div>
              </div>

              <CitationsDrawer
                citations={competitorResearchMutation.data.citations || []}
              />
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-border rounded-2xl">
              <p className="text-xs text-muted-foreground">
                Click &apos;Re-run Competitor Intelligence&apos; to scan
                competitors.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Grounded Risk Analysis */}
      {activeTab === "risks" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              Evidence-Grounded Risk & Regulatory Analysis
            </h3>
            <button
              type="button"
              onClick={() => riskResearchMutation.mutate()}
              disabled={riskResearchMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600/30 text-xs font-semibold rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${riskResearchMutation.isPending ? "animate-spin" : ""}`}
              />
              Re-run Risk Intelligence
            </button>
          </div>

          {riskResearchMutation.isError && (
            <div role="alert" className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <span>Risk research request failed. Please retry or check your provider configuration in Settings.</span>
            </div>
          )}

          {riskResearchMutation.isPending ? (
            <div role="status" className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <p className="text-xs text-muted-foreground">
                Analyzing regulatory precedents and security requirements...
              </p>
            </div>
          ) : riskResearchMutation.data ? (
            <div className="space-y-6">
              <ResearchStatusBanner
                status={riskResearchMutation.data.status}
                sourceCount={riskResearchMutation.data.citations?.length || 0}
              />

              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <h4 className="text-sm font-bold text-foreground">
                    Regulatory & Execution Risks
                  </h4>
                  <span className="text-xs font-mono font-bold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                    Risk Score: {riskResearchMutation.data.overall_risk_score}
                    /100
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  {(riskResearchMutation.data.risks || []).map(
                    (risk: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-background border border-border/60 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-foreground text-sm">
                            {risk.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase text-muted-foreground">
                              {risk.category}
                            </span>
                            <EvidenceBadge type="INFERENCE" />
                          </div>
                        </div>
                        <p className="text-foreground/90">{risk.description}</p>
                        <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 text-[11px]">
                          <strong>Mitigation:</strong>{" "}
                          {risk.mitigation_strategy}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <CitationsDrawer
                citations={riskResearchMutation.data.citations || []}
              />
            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-border rounded-2xl">
              <p className="text-xs text-muted-foreground">
                Click &apos;Re-run Risk Intelligence&apos; to analyze risks.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AIAnalysisPage() {
  return (
    <React.Suspense
      fallback={
        <div role="status" className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="sr-only">Loading analysis workspace...</span>
        </div>
      }
    >
      <AIAnalysisContent />
    </React.Suspense>
  );
}
