"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProjects } from "../../../../../hooks/useProjects";
import {
  useIdeaSubmission,
  IdeaData,
} from "../../../../../hooks/useIdeaSubmission";
import { Loader2, Save, Send, ChevronLeft } from "lucide-react";
import Link from "next/link";

function useDebounceCallback<T extends (...args: any[]) => void>(
  callback: T,
  delay: number,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  return useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay],
  );
}

export default function IdeaSubmissionPage() {
  const { slug } = useParams();
  const router = useRouter();

  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];
  const currentProject = projects.find((p) => p.slug === slug);
  const projectId = currentProject?.id || null;

  const { ideasListQuery } = useIdeaSubmission(projectId);
  const existingIdea = ideasListQuery.data?.[0] || null;
  const existingIdeaId = existingIdea?.id || null;

  const { saveIdeaMutation, triggerEvaluationMutation } =
    useIdeaSubmission(projectId, existingIdeaId);

  const hydratedIdeaIdRef = useRef<string | null>(null);

  const [formData, setFormData] = useState<IdeaData>({
    problem_statement: "",
    solution_description: "",
    target_audience: "",
    business_model: "",
    competitors: "",
    unique_selling_proposition: "",
    technology_stack: "",
    budget: "",
    timeline: "",
    additional_notes: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Hydrate persisted idea fields once per idea ID (prevents background refetches
  // from overwriting active user edits and fixes empty form state on load).
  useEffect(() => {
    if (!existingIdea || hydratedIdeaIdRef.current === existingIdea.id) return;
    let parsedNotes: Record<string, string> = {};
    if (existingIdea.notes) {
      try {
        const candidate = JSON.parse(existingIdea.notes);
        if (candidate && typeof candidate === "object") {
          parsedNotes = candidate;
        }
      } catch {
        parsedNotes = { additional_notes: existingIdea.notes };
      }
    }
    setFormData((prev) => ({
      ...prev,
      ...existingIdea,
      target_audience: existingIdea.target_users || "",
      business_model: existingIdea.business_model || "",
      unique_selling_proposition: parsedNotes.usp || existingIdea.unique_selling_proposition || "",
      technology_stack: parsedNotes.tech_stack || existingIdea.technology_stack || "",
      budget: parsedNotes.budget || existingIdea.budget || "",
      timeline: parsedNotes.timeline || existingIdea.timeline || "",
      additional_notes: parsedNotes.additional_notes || existingIdea.additional_notes || "",
    }));
    hydratedIdeaIdRef.current = existingIdea.id || null;
  }, [existingIdea]);

  const TARGET_USERS_MAX_LENGTH = 500;
  const targetAudienceLength = (formData.target_audience || "").length;
  const isTargetAudienceTooLong = targetAudienceLength > TARGET_USERS_MAX_LENGTH;

  const doSave = useCallback(
    async (data: IdeaData) => {
      if ((data.target_audience || "").length > TARGET_USERS_MAX_LENGTH) {
        setSaveMessage("Target audience exceeds 500 characters");
        return;
      }
      setIsSaving(true);
      try {
        await saveIdeaMutation.mutateAsync(data);
        setSaveMessage("Saved just now");
      } catch (_err) {
        setSaveMessage("Error saving");
      } finally {
        setIsSaving(false);
      }
    },
    [saveIdeaMutation],
  );

  const debouncedSave = useDebounceCallback(doSave, 1500);

  const handleChange = (field: keyof IdeaData, value: string) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    setSaveMessage("Saving...");
    debouncedSave(newData);
  };

  const handleAnalyze = async () => {
    setSubmitError("");
    if (isTargetAudienceTooLong) {
      setSubmitError(
        `Target audience must be at most ${TARGET_USERS_MAX_LENGTH} characters (currently ${targetAudienceLength}).`
      );
      return;
    }
    try {
      // Final save before analyze
      const saved = await saveIdeaMutation.mutateAsync(formData);
      const job = await triggerEvaluationMutation.mutateAsync(saved.id);
      // Redirect to processing page with the job id
      router.push(`/projects/${slug}/processing?jobId=${job.id}`);
    } catch (err) {
      console.error(err);
      setSubmitError("Failed to start evaluation. Please retry.");
    }
  };

  if (projectsQuery.isLoading) {
    return (
      <div role="status" className="flex flex-col justify-center items-center h-96 gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" aria-hidden="true" />
        <span className="text-xs text-muted-foreground">Loading project...</span>
      </div>
    );
  }

  if (projectsQuery.isError) {
    return (
      <div role="alert" className="flex flex-col justify-center items-center h-96 gap-4 text-center px-6">
        <p className="text-sm font-medium text-destructive">
          Unable to load project details.
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => projectsQuery.refetch()}
            className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Retry
          </button>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-secondary/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="flex flex-col justify-center items-center h-96 gap-4 text-center px-6">
        <h2 className="text-lg font-bold text-foreground">Project Not Found</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          This project does not exist or may have been deleted.
        </p>
        <Link
          href="/dashboard"
          className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={`/projects/${slug}`}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm font-medium mb-4 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Project
          </Link>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Idea Definition
          </h1>
          <p className="text-muted-foreground mt-1">
            Project:{" "}
            <span className="text-primary font-medium">
              {currentProject.title}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div
            role="status"
            aria-live="polite"
            className="text-sm font-medium text-muted-foreground flex items-center gap-2"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saveMessage || "Up to date"}
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={
              isTargetAudienceTooLong ||
              triggerEvaluationMutation.isPending ||
              saveIdeaMutation.isPending
            }
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {triggerEvaluationMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Analyze Idea
          </button>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-xs text-destructive"
        >
          {submitError}
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl p-8 space-y-8 shadow-2xl">
        {/* Core Concept */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-foreground border-b border-border pb-2">
            1. Core Concept
          </h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="idea-problem-statement" className="block text-sm font-bold text-foreground/90 mb-2">
                Problem Statement
              </label>
              <textarea
                id="idea-problem-statement"
                value={formData.problem_statement}
                onChange={(e) =>
                  handleChange("problem_statement", e.target.value)
                }
                placeholder="What specific problem are you trying to solve?"
                className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all min-h-[100px]"
              />
            </div>

            <div>
              <label htmlFor="idea-solution-description" className="block text-sm font-bold text-foreground/90 mb-2">
                Solution Description
              </label>
              <textarea
                id="idea-solution-description"
                value={formData.solution_description}
                onChange={(e) =>
                  handleChange("solution_description", e.target.value)
                }
                placeholder="How does your product solve this problem?"
                className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all min-h-[100px]"
              />
            </div>
          </div>
        </section>

        {/* Market & Strategy */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-foreground border-b border-border pb-2">
            2. Market & Strategy
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="idea-target-audience" className="block text-sm font-bold text-foreground/90 mb-2">
                Target Audience
              </label>
              <input
                id="idea-target-audience"
                type="text"
                aria-invalid={isTargetAudienceTooLong}
                aria-describedby="idea-target-audience-meta"
                value={formData.target_audience}
                onChange={(e) =>
                  handleChange("target_audience", e.target.value)
                }
                placeholder="e.g. B2B SaaS Founders"
                className={`w-full bg-card/50 border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all ${
                  isTargetAudienceTooLong ? "border-destructive" : "border-border"
                }`}
              />
              <div id="idea-target-audience-meta" className="mt-1.5 flex items-center justify-between text-xs">
                {isTargetAudienceTooLong ? (
                  <span role="alert" className="text-destructive font-medium">
                    Maximum {TARGET_USERS_MAX_LENGTH} characters allowed.
                  </span>
                ) : (
                  <span className="text-muted-foreground">Concise description of your target users.</span>
                )}
                <span className={isTargetAudienceTooLong ? "text-destructive font-semibold tabular-nums" : "text-muted-foreground tabular-nums"}>
                  {targetAudienceLength}/{TARGET_USERS_MAX_LENGTH}
                </span>
              </div>
            </div>
            <div>
              <label htmlFor="idea-business-model" className="block text-sm font-bold text-foreground/90 mb-2">
                Business Model
              </label>
              <input
                id="idea-business-model"
                type="text"
                value={formData.business_model}
                onChange={(e) => handleChange("business_model", e.target.value)}
                placeholder="e.g. Subscription ($29/mo)"
                className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="idea-usp" className="block text-sm font-bold text-foreground/90 mb-2">
              Unique Selling Proposition (USP)
            </label>
            <textarea
              id="idea-usp"
              value={formData.unique_selling_proposition}
              onChange={(e) =>
                handleChange("unique_selling_proposition", e.target.value)
              }
              placeholder="Why are you 10x better than the alternative?"
              className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all min-h-[80px]"
            />
          </div>
        </section>

        {/* Technical & Execution */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-foreground border-b border-border pb-2">
            3. Technical & Execution
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="idea-technology-stack" className="block text-sm font-bold text-foreground/90 mb-2">
                Technology Stack
              </label>
              <input
                id="idea-technology-stack"
                type="text"
                value={formData.technology_stack}
                onChange={(e) =>
                  handleChange("technology_stack", e.target.value)
                }
                placeholder="e.g. Next.js, FastAPI, PostgreSQL"
                className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
              />
            </div>
            <div>
              <label htmlFor="idea-timeline" className="block text-sm font-bold text-foreground/90 mb-2">
                Timeline / Launch Goal
              </label>
              <input
                id="idea-timeline"
                type="text"
                value={formData.timeline}
                onChange={(e) => handleChange("timeline", e.target.value)}
                placeholder="e.g. Q4 2026"
                className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
