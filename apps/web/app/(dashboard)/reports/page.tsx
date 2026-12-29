"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useProjects } from "@/hooks/useProjects";
import { useApiClient } from "@/lib/api/client";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  Download,
  Eye,
  RefreshCw,
  Plus,
  Layers,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Copy,
  Check,
  FileCode,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EvaluationItem {
  id: string;
  project_id: string;
  idea_id: string;
  evaluation_type: string;
  status: string;
  created_at: string;
  result_payload: {
    score?: number;
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
    recommendations?: string[];
    architecture_breakdown?: string;
    dimensions?: Record<string, number>;
  };
}

export default function ReportsPage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects({ limit: 50 });
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [activePreviewEval, setActivePreviewEval] =
    useState<EvaluationItem | null>(null);
  const [previewMode, setPreviewMode] = useState<"markdown" | "json">(
    "markdown",
  );
  const [isCopied, setIsCopied] = useState(false);

  // Active project ID
  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : "");

  // Query evaluations for the active project
  const evaluationsQuery = useQuery({
    queryKey: ["projectEvaluationsReport", activeProjectId],
    queryFn: async () => {
      if (!activeProjectId) return [];
      const res = await api.get<EvaluationItem[]>(
        `/projects/${activeProjectId}/evaluations`,
      );
      return res.data;
    },
    enabled: !!activeProjectId,
  });

  const evaluations = evaluationsQuery.data || [];
  const completedEvaluations = evaluations.filter(
    (e) => e.status === "COMPLETED",
  );

  const activeProject = projects.find((p) => p.id === activeProjectId);

  const buildMarkdownReport = (item: EvaluationItem) => {
    const payload = item.result_payload || {};
    const title = activeProject?.title || "Startup Idea";
    const score =
      typeof payload.score === "number" ? `${payload.score} / 100` : "N/A";
    const summary = payload.summary || "No executive summary recorded.";
    const strengths =
      payload.strengths && payload.strengths.length > 0
        ? payload.strengths.map((s) => `- ${s}`).join("\n")
        : "- None recorded";
    const weaknesses =
      payload.weaknesses && payload.weaknesses.length > 0
        ? payload.weaknesses.map((w) => `- ${w}`).join("\n")
        : "- None recorded";
    const recommendations =
      payload.recommendations && payload.recommendations.length > 0
        ? payload.recommendations.map((r) => `- ${r}`).join("\n")
        : "- None recorded";
    const arch =
      payload.architecture_breakdown || "No architecture breakdown recorded.";

    return `# AI Idea Evaluation Report: ${title}
**Evaluation ID**: \`${item.id}\`  
**Overall Score**: ${score}  
**Generated**: ${new Date(item.created_at).toLocaleDateString()}  

---

## 1. Executive Summary
${summary}

---

## 2. Key Strengths
${strengths}

---

## 3. Critical Weaknesses & Risks
${weaknesses}

---

## 4. Strategic Recommendations
${recommendations}

---

## 5. Technical Architecture & Feasibility
${arch}
`;
  };

  // Dialog handles Escape-to-close natively via Radix.
  // This effect is kept only to reset preview mode when the dialog closes.
  useEffect(() => {
    if (!activePreviewEval) {
      setPreviewMode("markdown");
      setIsCopied(false);
    }
  }, [activePreviewEval]);

  // Download handlers
  const handleDownloadMarkdown = (item: EvaluationItem) => {
    const title = activeProject?.title || "Startup Idea";
    const mdContent = buildMarkdownReport(item);

    const blob = new Blob([mdContent], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-evaluation.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Markdown report downloaded!");
  };

  const handleDownloadJson = (item: EvaluationItem) => {
    const blob = new Blob([JSON.stringify(item.result_payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evaluation-${item.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON evaluation payload downloaded!");
  };

  const handleCopyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    toast.success("Copied report to clipboard!");
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="text-foreground py-4 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary font-medium text-sm mb-1">
            <FileText className="w-4 h-4" />
            <span>Reports & Exports Center</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Project Reports
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Review, preview, and download full evaluation reports and
            architecture summaries.
          </p>
        </div>

        {/* Project Selector */}
        {projects.length > 0 && (
          <div className="flex items-center gap-3 bg-card border border-border rounded-lg p-1.5">
            <Layers className="w-4 h-4 text-muted-foreground ml-2" />
            <Select
              value={activeProjectId}
              onValueChange={(value) => {
                setSelectedProjectId(value);
                setActivePreviewEval(null);
              }}
            >
              <SelectGroup>
                <SelectLabel className="text-muted-foreground text-xs font-medium">Project</SelectLabel>
                <SelectTrigger className="w-56 bg-card border-border text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
              </SelectGroup>
              <SelectContent className="bg-card border-border text-xs">
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {projectsQuery.isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-primary" />
          <span>Loading projects...</span>
        </div>
      ) : projects.length === 0 ? (
        /* Empty State: No Projects */
        <div className="bg-card/50 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            No Projects Found
          </h3>
          <p className="text-muted-foreground text-sm">
            Create your first project to begin generating evaluation reports and
            summaries.
          </p>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </Link>
        </div>
      ) : evaluationsQuery.isError ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 border border-red-900/40 rounded-2xl bg-card text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-400" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">
              Unable to load evaluations
            </h3>
            <p className="text-xs text-muted-foreground max-w-md">
              We couldn&apos;t reach the workspace API. Check your connection
              and try again.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => evaluationsQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </Button>
        </div>
      ) : evaluationsQuery.isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-primary" />
          <span>Loading project evaluation records...</span>
        </div>
      ) : completedEvaluations.length === 0 ? (
        /* Empty State: No Completed Evaluations */
        <div className="bg-card/50 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            No Completed Reports for {activeProject?.title}
          </h3>
          <p className="text-muted-foreground text-sm">
            Run an AI evaluation on ideas within this project to generate
            downloadable reports.
          </p>
          {activeProject && (
            <Link
              href={`/projects/${activeProject.slug}/analysis`}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span>Run AI Evaluation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      ) : (
        /* Populated State: Reports List Grid */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedEvaluations.map((item, idx) => {
              const res = item.result_payload || {};
              const hasScore = typeof res.score === "number";

              return (
                <Card
                  key={item.id}
                  className="bg-card border-border/80 hover:border-primary/40 transition-all shadow-md"
                >
                  <div className="space-y-5 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-border/60 pb-3">
                        <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
                          Report #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-lg text-emerald-400">
                          <Sparkles className="w-4 h-4" />
                          <span>{hasScore ? `${res.score} / 100` : "N/A"}</span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-foreground">
                        {activeProject?.title} Evaluation
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                        {res.summary || "No executive summary recorded."}
                      </p>

                      <div className="text-[11px] font-mono text-muted-foreground pt-1">
                        Evaluated:{" "}
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setActivePreviewEval(item)}
                        className="bg-card hover:bg-secondary"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadMarkdown(item)}
                          className="bg-primary/10 border-primary/30 text-primary hover:bg-primary/20 hover:text-primary"
                          title="Download Markdown (.md)"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>.MD</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadJson(item)}
                          className="bg-card/60 border-border text-foreground/80 hover:bg-secondary hover:text-foreground"
                          title="Download JSON Payload (.json)"
                        >
                          <FileCode className="w-3.5 h-3.5" />
                          <span>.JSON</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={activePreviewEval !== null} onOpenChange={(open) => !open && setActivePreviewEval(null)}>
        <DialogContent className="bg-card border-border max-w-3xl max-h-[85vh] overflow-y-auto">
          {activePreviewEval && (
            <>
              <DialogHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <DialogTitle className="flex items-center gap-2 text-foreground">
                    <FileText className="w-5 h-5 text-primary" />
                    {activeProject?.title} — Report Preview
                  </DialogTitle>
                </div>
                <DialogDescription className="text-muted-foreground text-xs mt-1">
                  Evaluation report for {activeProject?.title || "this project"}.
                </DialogDescription>
              </DialogHeader>

              {/* Markdown / JSON Tabs */}
              <Tabs value={previewMode} onValueChange={(v) => setPreviewMode(v as "markdown" | "json")} className="mt-4">
                <TabsList className="bg-background border border-border rounded-lg p-1 justify-start text-xs">
                  <TabsTrigger value="markdown" className="rounded-md px-3 text-xs">
                    Formatted
                  </TabsTrigger>
                  <TabsTrigger value="json" className="rounded-md px-3 text-xs">
                    JSON
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="markdown" className="mt-4 space-y-6">
                  <div className="bg-background border border-border rounded-xl p-5 space-y-2">
                    <div className="text-xs font-mono text-primary uppercase tracking-widest">
                      Overall Feasibility Score:{" "}
                      {typeof activePreviewEval.result_payload?.score === "number"
                        ? `${activePreviewEval.result_payload.score} / 100`
                        : "N/A"}
                    </div>
                    <p className="text-foreground/80 leading-relaxed text-sm">
                      {activePreviewEval.result_payload?.summary ||
                        "No executive summary recorded."}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-xl p-4 space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400">
                        Key Strengths
                      </h4>
                      <ul className="space-y-1 text-xs text-foreground/80">
                        {activePreviewEval.result_payload?.strengths &&
                        activePreviewEval.result_payload.strengths.length > 0 ? (
                          activePreviewEval.result_payload.strengths.map((s, i) => (
                            <li key={i}>• {s}</li>
                          ))
                        ) : (
                          <li className="text-muted-foreground italic">None recorded</li>
                        )}
                      </ul>
                    </div>

                    <div className="bg-red-950/20 border border-red-900/40 rounded-xl p-4 space-y-2">
                      <h4 className="font-bold text-xs uppercase tracking-wider text-red-400">
                        Risks & Weaknesses
                      </h4>
                      <ul className="space-y-1 text-xs text-foreground/80">
                        {activePreviewEval.result_payload?.weaknesses &&
                        activePreviewEval.result_payload.weaknesses.length > 0 ? (
                          activePreviewEval.result_payload.weaknesses.map((w, i) => (
                            <li key={i}>• {w}</li>
                          ))
                        ) : (
                          <li className="text-muted-foreground italic">None recorded</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-background border border-border rounded-xl p-4 space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-primary">
                      Strategic Recommendations
                    </h4>
                    <ul className="space-y-1 text-xs text-foreground/80">
                      {activePreviewEval.result_payload?.recommendations &&
                      activePreviewEval.result_payload.recommendations.length > 0 ? (
                        activePreviewEval.result_payload.recommendations.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))
                      ) : (
                        <li className="text-muted-foreground italic">None recorded</li>
                      )}
                    </ul>
                  </div>

                  <div className="bg-background border border-border rounded-xl p-4 space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400">
                      Technical Architecture & Feasibility
                    </h4>
                    <p className="text-xs text-foreground/80 leading-relaxed font-mono">
                      {activePreviewEval.result_payload
                        ?.architecture_breakdown ||
                        "No architecture breakdown recorded."}
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="json" className="mt-4">
                  <pre className="bg-background border border-border p-4 rounded-xl text-xs font-mono text-foreground/80 overflow-x-auto">
                    {JSON.stringify(activePreviewEval.result_payload, null, 2)}
                  </pre>
                </TabsContent>
              </Tabs>

              {/* Dialog Footer */}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleCopyContent(
                      previewMode === "markdown"
                        ? buildMarkdownReport(activePreviewEval)
                        : JSON.stringify(
                            activePreviewEval.result_payload,
                            null,
                            2,
                          ),
                    )
                  }
                  className="text-muted-foreground hover:text-foreground"
                >
                  {isCopied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>
                    {isCopied
                      ? "Copied!"
                      : previewMode === "markdown"
                        ? "Copy Markdown"
                        : "Copy JSON"}
                  </span>
                </Button>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={() => handleDownloadMarkdown(activePreviewEval)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Markdown</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
