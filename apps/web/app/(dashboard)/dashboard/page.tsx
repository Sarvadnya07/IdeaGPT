"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useProjects } from "../../../hooks/useProjects";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import {
  Folder,
  Plus,
  Loader2,
  Pin,
  Trash2,
  Archive,
  Copy,
  ExternalLink,
  Search,
  LayoutGrid,
  List,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // Debounce search
  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const {
    projectsQuery,
    togglePin,
    toggleArchive,
    deleteProject,
    duplicateProject,
  } = useProjects({
    search: debouncedSearch,
    sort_by: sortBy,
    is_archived: false,
  });

  const projects = projectsQuery.data?.items || [];
  const isLoading = projectsQuery.isLoading;
  const isError = projectsQuery.isError;

  const pinnedProjects = projects.filter((p) => p.is_pinned);
  const standardProjects = projects.filter((p) => !p.is_pinned);

  const handleDelete = (id: string, title: string) => {
    setPendingDelete({ id, title });
  };

  const confirmDeleteProject = () => {
    if (!pendingDelete) return;
    deleteProject.mutate(pendingDelete.id, {
      onSettled: () => setPendingDelete(null),
    });
  };

  return (
    <div className="space-y-8 py-4 relative">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Your Workspace
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Manage your AI analysis projects, evaluations, and product roadmaps.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 sm:max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search projects"
            placeholder="Search projects..."
            className="pl-10 pr-4"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 sm:ml-auto">
          <select
            aria-label="Sort projects"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-card border border-border rounded-xl px-3.5 py-2 text-sm text-foreground hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">Alphabetical</option>
            <option value="last_opened">Last Opened</option>
          </select>
          <div
            className="flex bg-card rounded-xl border border-border p-1"
            role="group"
            aria-label="View mode"
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              title="Grid view"
              className={`${viewMode === "grid" ? "text-foreground bg-secondary" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              title="List view"
              className={`${viewMode === "list" ? "text-foreground bg-secondary" : "text-muted-foreground hover:text-foreground"}`}
              onClick={() => setViewMode("list")}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div role="status" className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-xs text-muted-foreground">Loading your projects...</p>
        </div>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-center justify-center py-16 px-6 border border-destructive/30 rounded-2xl bg-card text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-destructive" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">
              Unable to load projects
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
            onClick={() => projectsQuery.refetch()}
            className="rounded-xl"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </Button>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 border border-border/60 rounded-2xl bg-card text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Folder className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">
              {debouncedSearch
                ? `No projects match "${debouncedSearch}"`
                : "No projects yet"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
              {debouncedSearch
                ? "Try a different search term or clear your filter to view all projects."
                : "Create your first project workspace to submit an idea, run AI evaluation, and build roadmaps."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {debouncedSearch ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSearch("")}
              >
                Clear search
              </Button>
            ) : (
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Plus className="w-4 h-4" />
                Create First Project
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {pinnedProjects.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Pin className="w-3.5 h-3.5 text-primary" /> Pinned
              </h2>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pinnedProjects.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onPin={() => togglePin.mutate(p.id)}
                      onPinPending={togglePin.isPending}
                      onDuplicate={() => duplicateProject.mutate(p.id)}
                      onDuplicatePending={duplicateProject.isPending}
                      onArchive={() => toggleArchive.mutate(p.id)}
                      onArchivePending={toggleArchive.isPending}
                      onDelete={() => handleDelete(p.id, p.title)}
                      onDeletePending={deleteProject.isPending}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {pinnedProjects.map((p) => (
                    <ProjectRow
                      key={p.id}
                      project={p}
                      onPin={() => togglePin.mutate(p.id)}
                      onPinPending={togglePin.isPending}
                      onDuplicate={() => duplicateProject.mutate(p.id)}
                      onDuplicatePending={duplicateProject.isPending}
                      onArchive={() => toggleArchive.mutate(p.id)}
                      onArchivePending={toggleArchive.isPending}
                      onDelete={() => handleDelete(p.id, p.title)}
                      onDeletePending={deleteProject.isPending}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {standardProjects.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                All Projects
              </h2>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {standardProjects.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onPin={() => togglePin.mutate(p.id)}
                      onPinPending={togglePin.isPending}
                      onDuplicate={() => duplicateProject.mutate(p.id)}
                      onDuplicatePending={duplicateProject.isPending}
                      onArchive={() => toggleArchive.mutate(p.id)}
                      onArchivePending={toggleArchive.isPending}
                      onDelete={() => handleDelete(p.id, p.title)}
                      onDeletePending={deleteProject.isPending}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {standardProjects.map((p) => (
                    <ProjectRow
                      key={p.id}
                      project={p}
                      onPin={() => togglePin.mutate(p.id)}
                      onPinPending={togglePin.isPending}
                      onDuplicate={() => duplicateProject.mutate(p.id)}
                      onDuplicatePending={duplicateProject.isPending}
                      onArchive={() => toggleArchive.mutate(p.id)}
                      onArchivePending={toggleArchive.isPending}
                      onDelete={() => handleDelete(p.id, p.title)}
                      onDeletePending={deleteProject.isPending}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete project?"
        description={
          pendingDelete
            ? `Delete "${pendingDelete.title}"? This removes the project and its associated workspace items.`
            : "This action removes the selected project."
        }
        confirmLabel="Delete Project"
        isPending={deleteProject.isPending}
        onConfirm={confirmDeleteProject}
      />
    </div>
  );
}

interface ProjectActionProps {
  project: {
    id: string;
    slug: string;
    title: string;
    description?: string | null;
    is_pinned?: boolean;
    updated_at: string;
  };
  onPin: () => void;
  onPinPending: boolean;
  onDuplicate: () => void;
  onDuplicatePending: boolean;
  onArchive: () => void;
  onArchivePending: boolean;
  onDelete: () => void;
  onDeletePending: boolean;
}

function ProjectActions({
  project,
  onPin,
  onPinPending,
  onDuplicate,
  onDuplicatePending,
  onArchive,
  onArchivePending,
  onDelete,
  onDeletePending,
}: ProjectActionProps) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={project.is_pinned ? `Unpin ${project.title}` : `Pin ${project.title}`}
        title={project.is_pinned ? "Unpin project" : "Pin project"}
        className={project.is_pinned ? "text-primary" : "text-muted-foreground hover:text-foreground"}
        disabled={onPinPending}
        onClick={onPin}
      >
        {onPinPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {!onPinPending && <Pin className="w-3.5 h-3.5" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Duplicate ${project.title}`}
        title="Duplicate project"
        className="text-muted-foreground hover:text-foreground"
        disabled={onDuplicatePending}
        onClick={onDuplicate}
      >
        {onDuplicatePending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {!onDuplicatePending && <Copy className="w-3.5 h-3.5" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Archive ${project.title}`}
        title="Archive project"
        className="text-muted-foreground hover:text-foreground"
        disabled={onArchivePending}
        onClick={onArchive}
      >
        {onArchivePending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {!onArchivePending && <Archive className="w-3.5 h-3.5" />}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Delete ${project.title}`}
        title="Delete project"
        className="text-muted-foreground hover:text-destructive hover:bg-destructive/20"
        disabled={onDeletePending}
        onClick={onDelete}
      >
        {onDeletePending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        {!onDeletePending && <Trash2 className="w-3.5 h-3.5" />}
      </Button>
    </div>
  );
}

function ProjectCard(props: ProjectActionProps) {
  const { project, onPinPending, onDuplicatePending, onArchivePending, onDeletePending } = props;
  return (
    <Card className="bg-card border-border/80 shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
      <div className="p-5 flex flex-col justify-between min-h-[184px]">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Folder className="w-5 h-5" />
            </div>
            <ProjectActions
              project={project}
              onPin={props.onPin}
              onPinPending={onPinPending}
              onDuplicate={props.onDuplicate}
              onDuplicatePending={onDuplicatePending}
              onArchive={props.onArchive}
              onArchivePending={onArchivePending}
              onDelete={props.onDelete}
              onDeletePending={onDeletePending}
            />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground line-clamp-1">
              {project.title}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
              {project.description || "No description provided."}
            </p>
          </div>
        </div>
        <div className="pt-4 mt-4 border-t border-border/60 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground font-medium">
            Updated {new Date(project.updated_at).toLocaleDateString()}
          </span>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Open <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

function ProjectRow(props: ProjectActionProps) {
  const { project, onPinPending, onDuplicatePending, onArchivePending, onDeletePending } = props;
  return (
    <Card className="bg-card border-border/80">
      <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Folder className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-foreground truncate">
              {project.title}
            </h3>
            <p className="text-xs text-muted-foreground truncate">
              {project.description || "No description provided."}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <span className="text-[11px] text-muted-foreground font-medium hidden md:inline">
            Updated {new Date(project.updated_at).toLocaleDateString()}
          </span>
          <ProjectActions
            project={project}
            onPin={props.onPin}
            onPinPending={onPinPending}
            onDuplicate={props.onDuplicate}
            onDuplicatePending={onDuplicatePending}
            onArchive={props.onArchive}
            onArchivePending={onArchivePending}
            onDelete={props.onDelete}
            onDeletePending={onDeletePending}
          />
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/15 hover:bg-primary/25 text-xs font-bold text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Open <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
