"use client";

import React, { useState } from "react";
import { useProjects } from "../../../hooks/useProjects";
import { useIdea } from "../../../hooks/useIdea";
import {
  useRoadmaps,
  Milestone,
  Task,
  
} from "../../../hooks/useRoadmaps";
import { useApiClient } from "@/lib/api/client";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Map,
  Plus,
  Loader2,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  
  Sparkles,
  Layers,
  BrainCircuit,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export default function RoadmapPage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // Default to first project if available and none selected
  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : null);
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const { roadmapsQuery, createRoadmap, updateRoadmap, deleteRoadmap } =
    useRoadmaps(activeProjectId);
  const roadmaps = roadmapsQuery.data || [];
  const activeRoadmap = roadmaps.length > 0 ? roadmaps[0] : null;

  const { ideasQuery } = useIdea(activeProjectId);
  const projectIdeas = ideasQuery.data || [];
  const primaryIdea = projectIdeas[0];

  const [selectedProvider, _setSelectedProvider] = useState<string>("groq");
  const [selectedModel, setSelectedModel] = useState<string>(
    "llama-3.3-70b-versatile",
  );
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);

  // New Milestone Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteRoadmapOpen, setConfirmDeleteRoadmapOpen] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneObjective, setMilestoneObjective] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDays, _setTaskDays] = useState<number>(3);

  const handleGenerateAIRoadmap = async () => {
    if (!activeProjectId) return;
    setIsGeneratingAI(true);
    try {
      const res = await api.post<any>("/ai/roadmap", {
        project_id: activeProjectId,
        idea_id: primaryIdea?.id || undefined,
        title: primaryIdea?.title || activeProject?.title || "Startup Product",
        category:
          primaryIdea?.industry || activeProject?.category || "B2B SaaS",
        problem_statement: primaryIdea?.problem_statement || "",
        solution_description: primaryIdea?.solution_description || "",
        target_users: primaryIdea?.target_users || "",
        provider: selectedProvider,
        model: selectedModel,
      });

      const generatedMilestones: Milestone[] = res.data.milestones;

      if (activeRoadmap) {
        await updateRoadmap.mutateAsync({
          roadmapId: activeRoadmap.id,
          data: { milestones: generatedMilestones },
        });
      } else {
        await createRoadmap.mutateAsync({
          milestones: generatedMilestones,
          status: "active",
        });
      }
      toast.success(`Dynamic AI roadmap generated with ${selectedModel}!`);
    } catch (_err) {
      toast.error("Failed to generate AI roadmap.");
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleCreateRoadmap = async () => {
    if (!activeProjectId) return;
    await handleGenerateAIRoadmap();
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoadmap || !milestoneTitle.trim()) return;

    const newMilestone: Milestone = {
      title: milestoneTitle,
      objective: milestoneObjective || "Milestone objective",
      tasks: taskTitle.trim()
        ? [{ title: taskTitle, estimated_days: taskDays, status: "pending" }]
        : [],
    };

    const updatedMilestones = [...activeRoadmap.milestones, newMilestone];

    try {
      await updateRoadmap.mutateAsync({
        roadmapId: activeRoadmap.id,
        data: { milestones: updatedMilestones },
      });
      toast.success("Milestone added to roadmap!");
      setIsModalOpen(false);
      setMilestoneTitle("");
      setMilestoneObjective("");
      setTaskTitle("");
    } catch (_err) {
      toast.error("Failed to update roadmap.");
    }
  };

  const handleToggleTaskStatus = async (
    milestoneIdx: number,
    taskIdx: number,
  ) => {
    if (!activeRoadmap) return;

    const updatedMilestones = JSON.parse(
      JSON.stringify(activeRoadmap.milestones),
    ) as Milestone[];
    const currentStatus = updatedMilestones[milestoneIdx].tasks[taskIdx].status;

    const nextStatus: Task["status"] =
      currentStatus === "pending"
        ? "in_progress"
        : currentStatus === "in_progress"
          ? "completed"
          : "pending";

    updatedMilestones[milestoneIdx].tasks[taskIdx].status = nextStatus;

    try {
      await updateRoadmap.mutateAsync({
        roadmapId: activeRoadmap.id,
        data: { milestones: updatedMilestones },
      });
    } catch (_err) {
      toast.error("Failed to update task status.");
    }
  };

  const handleDeleteRoadmap = () => {
    if (!activeRoadmap) return;
    setConfirmDeleteRoadmapOpen(true);
  };

  const confirmDeleteRoadmap = async () => {
    if (!activeRoadmap) return;
    try {
      await deleteRoadmap.mutateAsync(activeRoadmap.id);
      toast.success("Roadmap deleted.");
    } catch (_err) {
      toast.error("Failed to delete roadmap.");
    } finally {
      setConfirmDeleteRoadmapOpen(false);
    }
  };

  return (
    <div className="space-y-8 py-4 max-w-6xl mx-auto">
      {/* Top Heading & Project Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Map className="w-4 h-4" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Product Roadmaps
            </h1>
          </div>
          <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
            Track execution timelines, milestones, and task statuses across your
            projects.
          </p>
        </div>

        {/* Project Dropdown */}
        {projects.length > 0 && (
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Project:
            </label>
            <select
              aria-label="Select project"
              value={activeProjectId || ""}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="bg-card border border-border rounded-xl px-4 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Loading State */}
      {projectsQuery.isLoading || roadmapsQuery.isLoading ? (
        <div role="status" className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        /* Empty State: No Projects */
        <div className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <Layers className="w-12 h-12 text-muted-foreground/60 mb-2" />
          <h3 className="text-lg font-bold text-foreground">
            No Projects Available
          </h3>
          <p className="text-xs text-muted-foreground max-w-md">
            Create your first project from the dashboard before generating a
            product roadmap.
          </p>
        </div>
      ) : !activeRoadmap ? (
        /* Empty State: Project Has No Roadmap */
        <div className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">
            No Roadmap for {activeProject?.title}
          </h3>
          <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
            Generate an AI-synthesized execution roadmap tailored specifically
            to your startup idea.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <select
              aria-label="AI model"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-card border border-border rounded-xl px-3 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="llama-3.3-70b-versatile">
                Llama 3.3 70B Versatile (Groq)
              </option>
              <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Groq)</option>
              <option value="openai/gpt-oss-20b">GPT-OSS 20B (Groq)</option>
            </select>

            <button
              type="button"
              onClick={handleCreateRoadmap}
              disabled={isGeneratingAI || createRoadmap.isPending}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isGeneratingAI || createRoadmap.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating with
                  AI...
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4" /> Generate AI Roadmap
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Populated State: Active Roadmap View */
        <div className="space-y-6">
          {/* Action Header */}
          <div className="flex flex-wrap items-center justify-between bg-card border border-border/60 rounded-2xl p-4 px-6 gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                Status:
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                {activeRoadmap.status}
              </span>
              <span className="text-xs text-muted-foreground">
                • {activeRoadmap.milestones.length} Milestones
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                aria-label="AI model"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-card border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="llama-3.3-70b-versatile">
                  Llama 3.3 70B Versatile (Groq)
                </option>
                <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Groq)</option>
                <option value="openai/gpt-oss-20b">GPT-OSS 20B (Groq)</option>
              </select>

              <button
                type="button"
                onClick={handleGenerateAIRoadmap}
                disabled={isGeneratingAI}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/30 hover:bg-primary/20 text-primary rounded-lg text-xs font-bold transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {isGeneratingAI ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Regenerate with Groq
              </button>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>

              <button
                type="button"
                onClick={handleDeleteRoadmap}
                className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-destructive border border-transparent hover:border-destructive/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                title="Delete Roadmap"
                aria-label="Delete Roadmap"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Timeline Milestones */}
          <div className="space-y-6">
            {activeRoadmap.milestones.map((milestone, mIdx) => (
              <div
                key={mIdx}
                className="bg-card border border-border/60 rounded-2xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] space-y-4"
              >
                <div className="flex items-start justify-between border-b border-border/60 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-black">
                        {mIdx + 1}
                      </span>
                      {milestone.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 font-medium leading-relaxed">
                      {milestone.objective}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateAIRoadmap}
                    disabled={isGeneratingAI}
                    className="text-[11px] flex items-center gap-1 text-muted-foreground hover:text-primary px-2.5 py-1 rounded bg-card border border-border hover:border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    <RefreshCw className="w-3 h-3" /> Regenerate
                  </button>
                </div>

                {/* Tasks List */}
                <div className="space-y-2 pt-2">
                  {milestone.tasks.length === 0 ? (
                    <div className="text-xs text-muted-foreground/70 italic">
                      No tasks listed for this milestone.
                    </div>
                  ) : (
                    milestone.tasks.map((task, tIdx) => (
                      <button
                        key={tIdx}
                        type="button"
                        onClick={() => handleToggleTaskStatus(mIdx, tIdx)}
                        aria-label={`${task.title}: ${task.status.replace("_", " ")}. Click to change status.`}
                        className="w-full text-left flex items-center justify-between p-3 bg-background border border-border rounded-xl hover:border-border transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <div className="flex items-center gap-3">
                          {task.status === "completed" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : task.status === "in_progress" ? (
                            <Clock className="w-4 h-4 text-primary shrink-0 animate-pulse" />
                          ) : (
                            <Circle className="w-4 h-4 text-muted-foreground/70 shrink-0 group-hover:text-muted-foreground" />
                          )}
                          <span
                            className={`text-xs font-semibold ${
                              task.status === "completed"
                                ? "text-muted-foreground line-through"
                                : "text-foreground"
                            }`}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          {task.estimated_days && (
                            <span className="text-[10px] text-muted-foreground/70 font-medium">
                              {task.estimated_days}d est.
                            </span>
                          )}
                          <span
                            className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
                              task.status === "completed"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : task.status === "in_progress"
                                  ? "bg-primary/10 text-primary border-primary/20"
                                  : "bg-card text-muted-foreground border-border"
                            }`}
                          >
                            {task.status.replace("_", " ")}
                          </span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Milestone Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-card border-border text-card-foreground rounded-2xl p-6 w-[calc(100%-2rem)] max-w-md shadow-2xl">
          <DialogHeader className="text-left">
            <DialogTitle className="text-lg font-bold text-foreground">
              Add Milestone
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Add a new milestone and optional initial task to this roadmap.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMilestone} className="space-y-4">
            <div>
              <label htmlFor="milestone-title" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">
                Milestone Title *
              </label>
              <input
                id="milestone-title"
                type="text"
                required
                placeholder="e.g. Phase 3: Scaling & Analytics"
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="milestone-objective" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">
                Objective
              </label>
              <input
                id="milestone-objective"
                type="text"
                placeholder="e.g. Implement multi-region caching and load testing"
                value={milestoneObjective}
                onChange={(e) => setMilestoneObjective(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="milestone-initial-task" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-1">
                Initial Task
              </label>
              <input
                id="milestone-initial-task"
                type="text"
                placeholder="e.g. Setup Redis cluster"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateRoadmap.isPending}
                className="px-4 py-2 text-xs font-bold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {updateRoadmap.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Save Milestone"
                )}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteRoadmapOpen}
        onOpenChange={setConfirmDeleteRoadmapOpen}
        title="Delete roadmap?"
        description="Are you sure you want to delete this roadmap and its milestones? This action cannot be undone."
        confirmLabel="Delete Roadmap"
        isPending={deleteRoadmap.isPending}
        onConfirm={confirmDeleteRoadmap}
      />
    </div>
  );
}
