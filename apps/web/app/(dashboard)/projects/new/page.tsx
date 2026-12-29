"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProjects } from "../../../../hooks/useProjects";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject } = useProjects();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [isDraftSaved, setIsDraftSaved] = useState(false);

  // Draft Recovery on Mount
  useEffect(() => {
    const draft = localStorage.getItem("project_draft");
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        setTitle(parsed.title || "");
        setDescription(parsed.description || "");
        setCategory(parsed.category || "Other");
      } catch (_e) {}
    }
  }, []);

  // Auto Save Draft
  useEffect(() => {
    const t = setTimeout(() => {
      if (title || description) {
        localStorage.setItem(
          "project_draft",
          JSON.stringify({ title, description, category }),
        );
        setIsDraftSaved(true);
        setTimeout(() => setIsDraftSaved(false), 2000);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [title, description, category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Prevent double submission
    if (createProject.isPending) {
      return;
    }
    if (!title.trim()) {
      toast.error("Please provide a project title.");
      return;
    }

    try {
      const created = await createProject.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        category,
      });
      localStorage.removeItem("project_draft"); // Clear draft on success
      router.push(
        created?.slug ? `/projects/${created.slug}/idea` : "/dashboard",
      );
    } catch (err: any) {
      console.error("Project creation error:", err);
      // The API client interceptor in client.ts already triggers formatted toast notifications.
      // Only display fallback if not an Axios error:
      if (!err?.isAxiosError && err?.message) {
        toast.error(err.message);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 text-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Create New Project
          </h1>
          <p className="text-muted-foreground text-sm">
            Define your idea and initialize an isolated workspace.
          </p>
        </div>
        {isDraftSaved && (
          <div role="status" aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground bg-card px-3 py-1.5 rounded-md border border-border">
            <Save className="w-3 h-3" /> Draft Auto-saved
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-card border border-border/80 p-6 sm:p-8 rounded-2xl"
      >
        <div className="space-y-2">
          <label htmlFor="project-title" className="text-sm font-medium text-foreground">
            Project Title
          </label>
          <Input
            id="project-title"
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-auto w-full bg-card border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground"
            placeholder="e.g. Nexus - AI Development Platform"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="project-category" className="text-sm font-medium text-foreground">
            Category
          </label>
          <select
            id="project-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            <option value="B2B SaaS">B2B SaaS</option>
            <option value="B2C Consumer">B2C Consumer</option>
            <option value="Fintech">Fintech</option>
            <option value="Healthtech">Healthtech</option>
            <option value="E-commerce">E-commerce</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="project-description" className="text-sm font-medium text-foreground">
            Description
          </label>
          <Textarea
            id="project-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[128px] w-full bg-card border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground resize-none"
            placeholder="Briefly describe what you're building..."
          />
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-xl bg-card border border-border hover:bg-secondary text-foreground/90 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Cancel
          </Link>
          <Button
            type="submit"
            disabled={createProject.isPending || !title.trim()}
            className="gap-2 rounded-xl px-6 py-2.5 text-sm font-bold"
          >
            {createProject.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            Initialize Workspace
          </Button>
        </div>
      </form>
    </div>
  );
}
