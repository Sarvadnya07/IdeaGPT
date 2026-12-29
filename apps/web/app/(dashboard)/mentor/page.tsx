"use client";

import React, { useState } from "react";
import { useProjects } from "../../../hooks/useProjects";
import { useApiClient } from "@/lib/api/client";
import { toast } from "sonner";
import {
  GraduationCap,
  
  Compass,
  AlertOctagon,
  Calendar,
  HelpCircle,
  Loader2,
  RefreshCw,
  UserCheck,
  CheckCircle2,
} from "lucide-react";
import { useLabArtifact } from "@/hooks/useLabArtifact";

interface MentorPersona {
  name: string;
  role: string;
  philosophy: string;
}

interface BlindspotItem {
  blindspot: string;
  why_it_kills_startups: string;
  immediate_action: string;
}

interface MentalModelItem {
  model_name: string;
  how_to_apply: string;
}

interface ExecutionPlan {
  days_30: string[];
  days_60: string[];
  days_90: string[];
}

interface MentorLabResult {
  mentor_persona: MentorPersona;
  executive_coaching_summary: string;
  top_founder_blindspots: BlindspotItem[];
  applied_mental_models: MentalModelItem[];
  execution_plan_30_60_90: ExecutionPlan;
  critical_questions_for_the_founder: string[];
}

export default function MentorLabPage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : "");
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<MentorLabResult | null>(null);

  const labArtifact = useLabArtifact<MentorLabResult>(
    activeProjectId,
    "mentor_lab"
  );

  React.useEffect(() => {
    if (labArtifact.payload) {
      setResult(labArtifact.payload);
    } else if (!labArtifact.isLoading) {
      setResult(null);
    }
  }, [labArtifact.payload, labArtifact.isLoading, activeProjectId]);

  const handleGenerate = async () => {
    if (!activeProject) {
      toast.error("Please select a project first.");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await api.post<MentorLabResult>("/ai/labs/mentor", {
        project_id: activeProjectId || undefined,
        title: activeProject.title,
        category: activeProject.category || "B2B SaaS",
        stage: "Early Stage / Seed",
        challenges: "Customer acquisition velocity and architectural scaling",
      });
      setResult(res.data);
      await labArtifact.invalidate();
      toast.success("Founder Mentoring Session synthesized successfully!");
    } catch (_err: any) {
      toast.error("Failed to generate mentoring session");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 py-4 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest gap-1.5">
              <GraduationCap className="w-3 h-3" /> Founder Mentorship Lab
            </span>
            {labArtifact.artifact?.created_at && !isGenerating && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                Saved Result Restored ({new Date(labArtifact.artifact.created_at).toLocaleDateString()})
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {activeProject?.title || "Executive Founder Advisory"}
          </h1>
          <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
            High-leverage executive coaching, founder blindspot diagnostics,
            applied decision mental models, and structured 30-60-90 day
            execution milestones.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 md:shrink-0">
          <select
            aria-label="Select project"
            value={activeProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating || !activeProject}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-xl text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Consulting
                Mentor...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" /> Start Advisory Session
              </>
            )}
          </button>
        </div>
      </div>

      {labArtifact.isLoading && !result ? (
        <div role="status" className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <h3 className="text-sm font-medium text-foreground/90">
            Restoring saved Mentor session...
          </h3>
        </div>
      ) : result ? (
        <div className="space-y-6">
          {/* Mentor Persona & Executive Advice */}
          <div className="p-6 rounded-2xl bg-linear-to-r from-primary/10 to-purple-950/30 border border-primary/20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {result.mentor_persona.name}
                </h3>
                <span className="text-xs text-primary block">
                  {result.mentor_persona.role}
                </span>
              </div>
            </div>
            <p className="text-xs text-foreground/90 leading-relaxed font-medium">
              &ldquo;{result.executive_coaching_summary}&rdquo;
            </p>
            <span className="text-[11px] text-muted-foreground font-mono block pt-2 border-t border-border">
              Core Mantra: {result.mentor_persona.philosophy}
            </span>
          </div>

          {/* Top Founder Blindspots */}
          <div className="p-6 rounded-2xl bg-background/60 border border-border space-y-4">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-400" />
              <h3 className="text-xs font-bold text-foreground/90 uppercase tracking-wider">
                Top Founder Blindspots & Traps
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.top_founder_blindspots.map((b, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-background border border-border space-y-2"
                >
                  <span className="text-xs font-bold text-red-400 block">
                    {b.blindspot}
                  </span>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {b.why_it_kills_startups}
                  </p>
                  <div className="pt-2 border-t border-border">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                      Immediate Action:
                    </span>
                    <span className="text-[11px] text-foreground/90">
                      {b.immediate_action}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Applied Mental Models & 30-60-90 Day Plan */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mental Models */}
            <div className="p-6 rounded-2xl bg-background/60 border border-border space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold text-foreground/90 uppercase tracking-wider">
                  Applied Mental Models
                </h3>
              </div>
              <div className="space-y-3">
                {result.applied_mental_models.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-background border border-border space-y-1"
                  >
                    <span className="text-xs font-bold text-amber-400 block">
                      {m.model_name}
                    </span>
                    <p className="text-[11px] text-foreground/90 leading-relaxed">
                      {m.how_to_apply}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 30-60-90 Execution Plan */}
            <div className="p-6 rounded-2xl bg-background/60 border border-border space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-foreground/90 uppercase tracking-wider">
                  30-60-90 Day Action Plan
                </h3>
              </div>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-background border border-border space-y-1.5">
                  <span className="font-bold text-emerald-400 text-[11px] uppercase tracking-wider">
                    First 30 Days (Customer Discovery & MVP)
                  </span>
                  <ul className="text-[11px] text-muted-foreground list-disc list-inside space-y-1">
                    {result.execution_plan_30_60_90.days_30.map((task, i) => (
                      <li key={i}>{task}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border space-y-1.5">
                  <span className="font-bold text-primary text-[11px] uppercase tracking-wider">
                    Days 31-60 (Retention & Product Loop)
                  </span>
                  <ul className="text-[11px] text-muted-foreground list-disc list-inside space-y-1">
                    {result.execution_plan_30_60_90.days_60.map((task, i) => (
                      <li key={i}>{task}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border space-y-1.5">
                  <span className="font-bold text-purple-400 text-[11px] uppercase tracking-wider">
                    Days 61-90 (Monetization & Sales Velocity)
                  </span>
                  <ul className="text-[11px] text-muted-foreground list-disc list-inside space-y-1">
                    {result.execution_plan_30_60_90.days_90.map((task, i) => (
                      <li key={i}>{task}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Hard Questions for the Founder */}
          <div className="p-6 rounded-2xl bg-background/60 border border-border space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-purple-400" />
              <h3 className="text-xs font-bold text-foreground/90 uppercase tracking-wider">
                Critical Strategic Questions for Founders
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {result.critical_questions_for_the_founder.map((q, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-background border border-border text-xs text-foreground/90 flex items-start gap-2.5"
                >
                  <span className="text-purple-400 font-bold font-mono">
                    Q{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{q}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <GraduationCap className="w-12 h-12 text-muted-foreground/60 mb-2" />
          <h3 className="text-lg font-bold text-foreground">
            No Mentoring Session Recorded
          </h3>
          <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
            Click &quot;Start Advisory Session&quot; to diagnose early-stage
            blindspots and formulate an actionable 90-day plan.
          </p>
        </div>
      )}
    </div>
  );
}
