"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useProjects } from "@/hooks/useProjects";
import { useIdea } from "@/hooks/useIdea";
import { useApiClient } from "@/lib/api/client";
import {
  GitCompare,
  CheckCircle2,
  AlertCircle,
  
  Layers,
  ArrowRight,
  Sparkles,
  Zap,
  Award,
  RefreshCw,
  Plus,
} from "lucide-react";

export interface IdeaComparisonItem {
  idea_id: string;
  project_id: string;
  title: string;
  problem_statement?: string;
  solution_description?: string;
  target_users?: string;
  industry?: string;
  business_model?: string;
  stage?: string;
  tags?: string;
  completeness_score: number;
  evaluation_status: "evaluated" | "unevaluated";
  evaluation_id?: string;
  overall_score?: number;
  score_delta?: number;
  rank?: number;
  dimensions: Record<string, number>;
  evaluated_at?: string;
}

export interface IdeaComparisonResponse {
  compared_count: number;
  highest_score_idea_id?: string;
  ideas: IdeaComparisonItem[];
  dimension_labels: Record<string, string>;
}

export default function ComparePage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects({ limit: 50 });
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>(
    "llama-3.3-70b-versatile",
  );

  // Automatically select first project when loaded
  React.useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const { ideasQuery } = useIdea(selectedProjectId);
  const ideas = ideasQuery.data || [];

  const [selectedIdeaIds, setSelectedIdeaIds] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] =
    useState<IdeaComparisonResponse | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Toggle selection
  const handleToggleIdea = (ideaId: string) => {
    setErrorMsg(null);
    if (selectedIdeaIds.includes(ideaId)) {
      setSelectedIdeaIds(selectedIdeaIds.filter((id) => id !== ideaId));
    } else {
      if (selectedIdeaIds.length >= 5) {
        setErrorMsg("Maximum 5 ideas can be compared at once.");
        return;
      }
      setSelectedIdeaIds([...selectedIdeaIds, ideaId]);
    }
  };

  // Run Comparison
  const handleCompare = async () => {
    if (selectedIdeaIds.length < 2) {
      setErrorMsg("Select at least 2 ideas to compare.");
      return;
    }

    setIsComparing(true);
    setErrorMsg(null);

    try {
      const res = await api.post<IdeaComparisonResponse>(
        "/evaluations/compare",
        {
          idea_ids: selectedIdeaIds,
          model: selectedModel,
        },
      );
      setComparisonResult(res.data);
    } catch (err: any) {
      console.error("Comparison error:", err);
      const detail =
        err?.response?.data?.detail || "Failed to compare selected ideas.";
      setErrorMsg(detail);
    } finally {
      setIsComparing(false);
    }
  };

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId],
  );

  const highestScoreIdea = useMemo(() => {
    if (!comparisonResult?.ideas || comparisonResult.ideas.length === 0)
      return null;
    return [...comparisonResult.ideas].sort(
      (a, b) => (b.overall_score || 0) - (a.overall_score || 0),
    )[0];
  }, [comparisonResult]);

  return (
    <div className="text-foreground py-4 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary font-medium text-sm mb-1">
            <GitCompare className="w-4 h-4" />
            <span>Multi-Concept Comparative Matrix</span>
            <span className="bg-primary/10 text-primary border border-primary/20 text-[10px] px-2 py-0.5 rounded font-mono">
              ⚡ Powered by Groq
            </span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Compare Startup Ideas
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Side-by-side multi-dimensional benchmarking and competitive gap
            analysis.
          </p>
        </div>

        {/* Project Selector & AI Model */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Comparison model"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-card border border-border rounded-lg px-2.5 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="llama-3.3-70b-versatile">
              Llama 3.3 70B Versatile (Groq)
            </option>
            <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Groq)</option>
            <option value="openai/gpt-oss-20b">GPT-OSS 20B (Groq)</option>
          </select>

          {projects.length > 0 && (
            <div className="flex items-center gap-3 bg-card border border-border rounded-lg p-2">
              <Layers className="w-4 h-4 text-muted-foreground ml-2" />
              <select
                aria-label="Select project"
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setSelectedIdeaIds([]);
                  setComparisonResult(null);
                  setErrorMsg(null);
                }}
                className="bg-transparent text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer pr-4"
              >
                {projects.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-card text-foreground"
                  >
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {projectsQuery.isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-3">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Loading workspace projects...</span>
        </div>
      ) : projectsQuery.isError ? (
        <div className="bg-red-950/30 border border-red-900/50 rounded-xl p-10 text-center max-w-lg mx-auto my-12 space-y-4">
          <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
          <h3 className="text-lg font-semibold text-foreground">
            Unable to load projects
          </h3>
          <p className="text-muted-foreground text-xs">
            Please verify your connection and retry loading your workspace.
          </p>
          <button
            type="button"
            onClick={() => projectsQuery.refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary text-secondary-foreground text-xs font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : projects.length === 0 ? (
        /* Empty State: No Projects */
        <div className="bg-card/50 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            No Projects Available
          </h3>
          <p className="text-muted-foreground text-sm">
            You need at least one project with ideas to start comparing startup
            concepts.
          </p>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Project</span>
          </Link>
        </div>
      ) : ideasQuery.isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-3">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Loading project ideas...</span>
        </div>
      ) : ideas.length === 0 ? (
        /* Empty State: No Ideas in Selected Project */
        <div className="bg-card/50 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
            <GitCompare className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            No Ideas in Selected Project
          </h3>
          <p className="text-muted-foreground text-sm">
            Add at least two ideas to this project to perform multi-dimensional
            comparison.
          </p>
          <Link
            href={`/projects/${encodeURIComponent(activeProject?.slug || selectedProjectId)}/idea`}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Idea</span>
          </Link>
        </div>
      ) : (
        /* Selector & Action Bar */
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Select Ideas to Compare
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Choose between 2 and 5 ideas from this project.
                </p>
              </div>
              <div className="text-xs font-mono px-3 py-1 bg-secondary text-foreground/90 rounded-full border border-border">
                {selectedIdeaIds.length} / 5 Selected
              </div>
            </div>

            {/* Idea Selection Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {ideas.map((idea) => {
                const isSelected = selectedIdeaIds.includes(idea.id || "");
                return (
                  <button
                    type="button"
                    key={idea.id}
                    aria-pressed={isSelected}
                    onClick={() => idea.id && handleToggleIdea(idea.id)}
                    className={`w-full text-left p-4 rounded-lg border transition-all cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                      isSelected
                        ? "bg-primary/10 border-primary text-foreground"
                        : "bg-background/60 border-border hover:border-border text-foreground/90"
                    }`}
                  >
                    <div className="space-y-1 pr-2">
                      <div className="font-medium text-sm text-foreground line-clamp-1">
                        {idea.title}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {idea.problem_statement || "No problem statement"}
                      </p>
                      {idea.stage && (
                        <span className="inline-block text-[10px] uppercase font-mono px-2 py-0.5 bg-secondary text-muted-foreground rounded mt-1">
                          {idea.stage}
                        </span>
                      )}
                    </div>
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border bg-card"
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Error / Validation Banner */}
            {errorMsg && (
              <div className="bg-red-950/50 border border-red-800/80 rounded-lg p-3 flex items-center gap-2 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Compare Action Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCompare}
                disabled={selectedIdeaIds.length < 2 || isComparing}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  selectedIdeaIds.length >= 2 && !isComparing
                    ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg cursor-pointer"
                    : "bg-secondary text-muted-foreground cursor-not-allowed border border-border/50"
                }`}
              >
                {isComparing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Calculating Comparison Matrix...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>
                      Compare{" "}
                      {selectedIdeaIds.length > 0
                        ? `(${selectedIdeaIds.length})`
                        : ""}{" "}
                      Ideas
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Display */}
          {comparisonResult && (
            <div className="space-y-8 animate-in fade-in duration-300">
              {/* Winner Banner */}
              {highestScoreIdea && (
                <div className="bg-linear-to-r from-primary/20 via-card to-card border border-primary/30 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs uppercase font-mono tracking-wider text-primary font-semibold mb-1">
                        Highest Evaluated Score
                      </div>
                      <h3 className="text-2xl font-bold text-foreground">
                        {highestScoreIdea.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Achieved top score of{" "}
                        <span className="text-primary font-semibold">
                          {highestScoreIdea.overall_score}/100
                        </span>{" "}
                        across evaluated criteria.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Idea Comparison Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {comparisonResult.ideas.map((item) => (
                  <div
                    key={item.idea_id}
                    className={`bg-card border rounded-xl p-6 space-y-5 flex flex-col justify-between ${
                      item.idea_id === comparisonResult.highest_score_idea_id
                        ? "border-primary/80 ring-1 ring-primary/30"
                        : "border-border"
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-2 border-b border-border pb-4">
                        <div>
                          {item.rank && (
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary bg-primary/15 border border-primary/30 px-2 py-0.5 rounded">
                              Rank #{item.rank}
                            </span>
                          )}
                          <h3 className="text-xl font-bold text-foreground mt-1 line-clamp-1">
                            {item.title}
                          </h3>
                        </div>

                        {/* Overall Score Badge */}
                        {item.evaluation_status === "evaluated" &&
                        item.overall_score !== null ? (
                          <div className="text-right">
                            <div className="text-2xl font-black text-primary">
                              {item.overall_score}
                            </div>
                            {item.score_delta !== undefined &&
                              item.score_delta !== null && (
                                <div
                                  className={`text-[10px] font-mono ${
                                    item.score_delta === 0
                                      ? "text-emerald-400"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {item.score_delta === 0
                                    ? "Top Score"
                                    : `${item.score_delta}`}
                                </div>
                              )}
                          </div>
                        ) : (
                          <div className="text-xs bg-amber-950/60 border border-amber-800/60 text-amber-300 px-2 py-1 rounded">
                            Unevaluated
                          </div>
                        )}
                      </div>

                      {/* Completeness Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Data Completeness</span>
                          <span className="font-mono text-foreground">
                            {item.completeness_score}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${item.completeness_score}%` }}
                          />
                        </div>
                      </div>

                      {/* Key Attributes */}
                      <div className="space-y-2 text-xs">
                        <div className="text-muted-foreground">
                          <span className="font-semibold text-foreground/90">
                            Stage:
                          </span>{" "}
                          <span className="capitalize">
                            {item.stage || "Not specified"}
                          </span>
                        </div>
                        <div className="text-muted-foreground line-clamp-2">
                          <span className="font-semibold text-foreground/90">
                            Problem:
                          </span>{" "}
                          {item.problem_statement || "No details provided"}
                        </div>
                      </div>
                    </div>

                    {/* Unevaluated Call-to-Action */}
                    {item.evaluation_status === "unevaluated" && (
                      <div className="bg-background border border-border rounded-lg p-3 text-center space-y-2">
                        <p className="text-xs text-muted-foreground">
                          Evaluation not available for this idea.
                        </p>
                        <Link
                          href={`/projects/${encodeURIComponent(
                            projects.find((p) => p.id === item.project_id)?.slug ||
                              activeProject?.slug ||
                              item.project_id,
                          )}/idea`}
                          className="inline-flex items-center justify-center gap-1.5 w-full bg-secondary hover:bg-secondary/80 text-foreground text-xs font-medium py-1.5 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span>Run Evaluation</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Dimensional Breakdown Matrix Table */}
              <div className="bg-card border border-border rounded-xl p-6 space-y-4 overflow-x-auto">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span>Evaluation Dimensions Comparison</span>
                  </h3>
                </div>

                <table className="w-full text-left text-sm text-foreground/90">
                  <thead>
                    <tr className="border-b border-border text-xs font-mono uppercase text-muted-foreground">
                      <th scope="col" className="py-3 px-4 min-w-45">Dimension</th>
                      {comparisonResult.ideas.map((item) => (
                        <th
                          scope="col"
                          key={item.idea_id}
                          className="py-3 px-4 min-w-40"
                        >
                          {item.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {Object.entries(comparisonResult.dimension_labels).map(
                      ([key, label]) => (
                        <tr key={key} className="hover:bg-secondary/30">
                          <td className="py-3 px-4 font-medium text-foreground">
                            {label}
                          </td>
                          {comparisonResult.ideas.map((item) => {
                            const val = item.dimensions[key];
                            return (
                              <td key={item.idea_id} className="py-3 px-4">
                                {item.evaluation_status === "evaluated" &&
                                val !== undefined ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-12 bg-secondary h-2 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-primary/80"
                                        style={{
                                          width: `${Math.min(val, 100)}%`,
                                        }}
                                      />
                                    </div>
                                    <span className="font-mono text-xs text-foreground">
                                      {val}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground italic">
                                    N/A
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
