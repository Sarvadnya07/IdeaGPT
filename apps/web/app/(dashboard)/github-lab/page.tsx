"use client";

import React, { useState } from "react";
import { useProjects } from "../../../hooks/useProjects";
import { useApiClient } from "@/lib/api/client";
import { toast } from "sonner";
import {
  GitBranch,
  FolderTree,
  FileCode,
  Terminal,
  Copy,
  Check,
  Loader2,
  RefreshCw,
  ExternalLink,
  BookOpen,
  Box,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { useLabArtifact } from "@/hooks/useLabArtifact";

interface DirectoryItem {
  path: string;
  type: "file" | "dir";
  description: string;
}

interface OpenSourceLib {
  name: string;
  purpose: string;
  url: string;
}

interface GitHubLabResult {
  repository_name: string;
  description: string;
  license: string;
  directory_tree: DirectoryItem[];
  ci_cd_workflow: string;
  dockerfile: string;
  readme_content: string;
  recommended_open_source_libs: OpenSourceLib[];
}

export default function GithubLabPage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects();
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : "");
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GitHubLabResult | null>(null);
  const [activeTab, setActiveTab] = useState<
    "tree" | "cicd" | "docker" | "readme"
  >("tree");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const labArtifact = useLabArtifact<GitHubLabResult>(
    activeProjectId,
    "github_lab"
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
      const res = await api.post<GitHubLabResult>("/ai/labs/github", {
        project_id: activeProjectId || undefined,
        title: activeProject.title,
        category: activeProject.category || "B2B SaaS",
        description: activeProject.description || "",
      });
      setResult(res.data);
      await labArtifact.invalidate();
      toast.success("GitHub Codebase Scaffolding generated successfully!");
    } catch (_err: any) {
      toast.error("Failed to generate repository blueprint");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-8 py-4 max-w-6xl mx-auto">
      {/* Top Banner Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-secondary text-foreground/90 border border-border uppercase tracking-widest gap-1.5">
              <GitBranch className="w-3 h-3" /> GitHub Architecture Lab
            </span>
            {labArtifact.artifact?.created_at && !isGenerating && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary border border-primary/20 gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                Saved Result Restored ({new Date(labArtifact.artifact.created_at).toLocaleDateString()})
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {activeProject?.title || "Codebase Scaffolder"}
          </h1>
          <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
            Generate production repository directory structures, CI/CD automated
            test workflows, Docker container definitions, and comprehensive
            README documentation.
          </p>
        </div>

        {/* Project Selector & Actions */}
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
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Synthesizing
                Repo...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" /> Scaffold Codebase
              </>
            )}
          </button>
        </div>
      </div>

      {labArtifact.isLoading && !result ? (
        <div role="status" className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <h3 className="text-sm font-medium text-foreground/90">
            Restoring saved GitHub blueprint...
          </h3>
        </div>
      ) : result ? (
        <div className="space-y-6">
          {/* Repo Overview Card */}
          <div className="p-6 rounded-2xl bg-background/60 border border-border flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground font-mono">
                  {result.repository_name}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-mono bg-secondary text-muted-foreground rounded-md">
                  {result.license} License
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{result.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(result.readme_content, "readme_full")
                }
                className="px-3 py-1.5 bg-card hover:bg-secondary text-foreground/90 rounded-xl text-xs font-medium border border-border flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {copiedKey === "readme_full" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                Copy README
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div role="group" aria-label="Repository blueprint views" className="flex border-b border-border gap-2 overflow-x-auto">
            <button
              type="button"
              aria-pressed={activeTab === "tree"}
              onClick={() => setActiveTab("tree")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "tree"
                  ? "bg-card text-foreground border-t border-x border-border"
                  : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" /> Directory Structure
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "cicd"}
              onClick={() => setActiveTab("cicd")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "cicd"
                  ? "bg-card text-foreground border-t border-x border-border"
                  : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <FileCode className="w-3.5 h-3.5" /> CI/CD Workflow (.yml)
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "docker"}
              onClick={() => setActiveTab("docker")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "docker"
                  ? "bg-card text-foreground border-t border-x border-border"
                  : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" /> Dockerfile
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "readme"}
              onClick={() => setActiveTab("readme")}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                activeTab === "readme"
                  ? "bg-card text-foreground border-t border-x border-border"
                  : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> README Preview
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="p-6 rounded-2xl bg-card border border-border">
            {activeTab === "tree" && (
              <div className="space-y-3">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-4">
                  Target Repository Tree Layout
                </span>
                <div className="space-y-2">
                  {result.directory_tree.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-background/60 border border-border text-xs"
                    >
                      <div className="flex items-center gap-3 font-mono">
                        {item.type === "dir" ? (
                          <span className="text-amber-400">
                            📁 {item.path}/
                          </span>
                        ) : (
                          <span className="text-primary">
                            📄 {item.path}
                          </span>
                        )}
                      </div>
                      <span className="text-muted-foreground text-[11px]">
                        {item.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "cicd" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    .github/workflows/ci.yml
                  </span>
                  <button
                    type="button"
                    aria-label="Copy CI/CD workflow"
                    onClick={() =>
                      copyToClipboard(result.ci_cd_workflow, "cicd")
                    }
                    className="p-1.5 bg-card hover:bg-secondary text-foreground/90 rounded-lg text-xs flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {copiedKey === "cicd" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-background border border-border text-emerald-400 font-mono text-xs overflow-x-auto">
                  {result.ci_cd_workflow}
                </pre>
              </div>
            )}

            {activeTab === "docker" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    Dockerfile
                  </span>
                  <button
                    type="button"
                    aria-label="Copy Dockerfile"
                    onClick={() => copyToClipboard(result.dockerfile, "docker")}
                    className="p-1.5 bg-card hover:bg-secondary text-foreground/90 rounded-lg text-xs flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {copiedKey === "docker" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-background border border-border text-cyan-400 font-mono text-xs overflow-x-auto">
                  {result.dockerfile}
                </pre>
              </div>
            )}

            {activeTab === "readme" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    README.md
                  </span>
                  <button
                    type="button"
                    aria-label="Copy README preview"
                    onClick={() =>
                      copyToClipboard(result.readme_content, "readme_tab")
                    }
                    className="p-1.5 bg-card hover:bg-secondary text-foreground/90 rounded-lg text-xs flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {copiedKey === "readme_tab" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="p-6 rounded-xl bg-background border border-border text-foreground/90 text-xs whitespace-pre-wrap font-sans leading-relaxed">
                  {result.readme_content}
                </div>
              </div>
            )}
          </div>

          {/* Open Source Recommended Dependencies */}
          {result.recommended_open_source_libs?.length > 0 && (
            <div className="p-6 rounded-2xl bg-background/40 border border-border">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" /> Recommended
                High-Leverage Open Source Stack
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.recommended_open_source_libs.map((lib, idx) => (
                  <a
                    key={idx}
                    href={lib.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-card/60 border border-border/80 hover:border-primary/50 transition-all flex items-center justify-between text-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <div>
                      <span className="font-semibold text-foreground font-mono group-hover:text-primary">
                        {lib.name}
                      </span>
                      <span className="text-muted-foreground block text-[11px] mt-0.5">
                        {lib.purpose}
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-20 border border-border/60 rounded-2xl bg-card text-center p-8 space-y-4">
          <GitBranch className="w-12 h-12 text-muted-foreground/60 mb-2" />
          <h3 className="text-lg font-bold text-foreground">
            No GitHub Codebase Generated Yet
          </h3>
          <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
            Click &quot;Scaffold Codebase&quot; above to synthesize complete
            directory layouts, GitHub Actions workflows, and deployment
            Dockerfiles.
          </p>
        </div>
      )}
    </div>
  );
}
