"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useProjects } from "../../../../hooks/useProjects";
import { useIdea } from "../../../../hooks/useIdea";
import { useIdeaEvaluations } from "../../../../hooks/useEvaluation";
import { AlertTriangle, CheckCircle2, Clock, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

export default function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const { projectsQuery, deleteProject } = useProjects();

  const { slug } = use(params);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const project = projectsQuery.data?.items.find((p) => p.slug === slug);
  const { ideasQuery } = useIdea(project?.id || null);
  const latestIdea = ideasQuery.data?.[0] || null;
  const { data: evaluations } = useIdeaEvaluations(latestIdea?.id || null);
  const latestEvaluation = evaluations?.[0] || null;

  if (projectsQuery.isLoading)
    return (
      <div role="status" className="py-20 text-center text-muted-foreground animate-pulse">
        Loading Workspace...
      </div>
    );
  if (projectsQuery.isError)
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-destructive">Unable to load project.</p>
        <Button variant="secondary" onClick={() => projectsQuery.refetch()}>
          Retry
        </Button>
      </div>
    );
  if (!project)
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-muted-foreground">Project Not Found.</p>
        <Link
          href="/dashboard"
          className="text-primary hover:underline text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
        >
          Back to Dashboard
        </Link>
      </div>
    );

  const handleDelete = () => {
    setConfirmDeleteOpen(true);
  };

  const confirmDelete = async () => {
    await deleteProject.mutateAsync(project.id);
    setConfirmDeleteOpen(false);
    router.push("/dashboard");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {project.title}
          </h1>
          <p className="text-muted-foreground max-w-3xl leading-relaxed">
            {project.description || "No description provided."}
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-1">
          <span className="px-2 py-1 bg-secondary rounded text-xs text-muted-foreground border border-border">
            {project.category || "Uncategorized"}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1 mt-2">
            <Clock className="w-3 h-3" /> Updated{" "}
            {new Date(project.updated_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats / Actions */}
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Pending Actions</CardTitle>
            </CardHeader>
            <CardContent>
              {latestEvaluation ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 text-sm text-foreground/90 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Latest evaluation completed ({latestEvaluation.status}
                      {typeof latestEvaluation.result_payload?.score === "number"
                        ? ` — Score: ${latestEvaluation.result_payload.score}/100`
                        : ""}
                      ).
                    </span>
                  </div>
                  <Link
                    href={`/projects/${slug}/analysis`}
                    className="text-primary hover:underline text-xs font-semibold shrink-0"
                  >
                    View Analysis
                  </Link>
                </div>
              ) : latestIdea ? (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-sm text-foreground/90 flex items-center justify-between gap-3">
                  <span>Idea saved. Run an AI evaluation to generate scores, SWOT, and recommendations.</span>
                  <Link
                    href={`/projects/${slug}/analysis`}
                    className="text-primary hover:underline text-xs font-semibold shrink-0"
                  >
                    Run Evaluation
                  </Link>
                </div>
              ) : (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-sm text-foreground/90 flex items-center justify-between gap-3">
                  <span>Complete your startup profile to generate an AI evaluation.</span>
                  <Link
                    href={`/projects/${slug}/idea`}
                    className="text-primary hover:underline text-xs font-semibold shrink-0"
                  >
                    Define Idea
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {latestEvaluation ? (
                <p className="text-muted-foreground text-sm">
                  Evaluation {latestEvaluation.status.toLowerCase()} on{" "}
                  {new Date(latestEvaluation.created_at).toLocaleDateString()}.
                </p>
              ) : latestIdea ? (
                <p className="text-muted-foreground text-sm">
                  Idea &ldquo;{latestIdea.title}&rdquo; saved.
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">Workspace initialized.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar / Danger Zone */}
        <div className="space-y-6">
          <Card className="bg-card border-destructive/30">
            <CardHeader>
              <CardTitle className="text-sm font-bold text-destructive flex items-center gap-2 uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Permanently delete this project and all associated AI analysis,
                reports, and roadmaps. This action cannot be undone.
              </p>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteProject.isPending}
                className="w-full flex items-center justify-center gap-2 bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/20 px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Trash2 className="w-4 h-4" />
                {deleteProject.isPending ? "Deleting..." : "Delete Project"}
              </button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Delete project permanently?"
        description={`Are you sure you want to permanently delete "${project.title}" and all associated AI analysis, reports, and roadmaps? This action cannot be undone.`}
        confirmLabel="Delete Project"
        isPending={deleteProject.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
