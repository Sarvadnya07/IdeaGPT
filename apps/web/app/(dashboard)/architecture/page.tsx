"use client";

import React, { useState, useEffect } from "react";

import { useProjects } from "@/hooks/useProjects";
import { useApiClient } from "@/lib/api/client";
import {
  Layers,
  Sparkles,
  RefreshCw,
  Server,
  Database,
  Shield,
  Network,
  Code2,
  Lock,
  
  CheckCircle2,
  DollarSign,
  Boxes,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MermaidViewer } from "@/components/execution/MermaidViewer";
import { CloudCostEstimator } from "@/components/execution/CloudCostEstimator";

interface ArchitectureBlueprintResponse {
  title: string;
  category: string;
  description: string;
  topology: Record<string, string>;
  mermaid_diagram: string;
  api_endpoints: Array<{
    method: string;
    path: string;
    description: string;
  }>;
  database_entities: Array<{
    table: string;
    columns: string[];
    description: string;
  }>;
  security_specifications: string[];
}

export default function ArchitecturePage() {
  const api = useApiClient();
  const { projectsQuery } = useProjects({ limit: 50 });
  const projects = projectsQuery.data?.items || [];

  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>(
    "llama-3.3-70b-versatile",
  );
  const [activeTab, setActiveTab] = useState<
    "topology" | "apis" | "database" | "security" | "cloud_costs"
  >("topology");
  const [blueprint, setBlueprint] =
    useState<ArchitectureBlueprintResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [customTopologyFocus, setCustomTopologyFocus] = useState<string>("");

  const activeProjectId =
    selectedProjectId || (projects.length > 0 ? projects[0].id : "");
  const activeProject = projects.find((p) => p.id === activeProjectId);

  const fetchBlueprint = async (
    title?: string,
    category?: string,
    desc?: string,
    customFocus?: string,
  ) => {
    setIsLoading(true);
    try {
      const projTitle = title || activeProject?.title || "Startup Concept";
      const projCategory = category || activeProject?.category || "B2B SaaS";
      const baseDesc = desc || activeProject?.description || "Cloud-native scalable AI co-founder architecture.";
      const finalDesc = customFocus ? `${baseDesc}. Focus: ${customFocus}` : baseDesc;

      const res = await api.post<ArchitectureBlueprintResponse>(
        "/ai/architecture",
        {
          title: projTitle,
          category: projCategory,
          description: finalDesc,
          project_id: activeProjectId || undefined,
          provider: "groq",
          model: selectedModel,
        },
      );
      setBlueprint(res.data);
      toast.success("Architecture Blueprint synthesized with AI!");
    } catch (err) {
      console.error("Failed to load blueprint:", err);
      // PRODUCT-01 P-11: the API client interceptor surfaces the specific failure.
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeProject) {
      fetchBlueprint(
        activeProject.title,
        activeProject.category || "B2B SaaS",
        activeProject.description || "",
      );
    } else if (projects.length === 0 && !projectsQuery.isLoading) {
      fetchBlueprint(
        "IdeaGPT System",
        "B2B SaaS",
        "AI Co-Founder Architecture",
      );
    }
  }, [activeProjectId]);

  const handleRegenerate = () => {
    fetchBlueprint(
      activeProject?.title || "Startup Concept",
      activeProject?.category || "B2B SaaS",
      activeProject?.description || "",
      customTopologyFocus,
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6 md:p-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary font-medium text-sm mb-1">
            <Boxes className="w-4 h-4" />
            <span>Blueprint Studio &amp; Systems Engineering</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Blueprint Studio
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            System topology, interactive Mermaid diagrams, REST API specs, database entity schemas, and multi-cloud FinOps.
          </p>
        </div>

        {/* Project Selector & AI Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="AI model"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-card border border-border rounded-lg px-2.5 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="llama-3.3-70b-versatile">
              Llama 3.3 70B (Groq Fast)
            </option>
            <option value="llama-3.1-8b-instant">
              Llama 3.1 8B Instant (Ultra Fast)
            </option>
            <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Groq)</option>
            <option value="openai/gpt-oss-20b">GPT-OSS 20B (Groq)</option>
          </select>

          {projects.length > 0 && (
            <div className="flex items-center gap-2 bg-card border border-border rounded-lg p-2">
              <Layers className="w-4 h-4 text-muted-foreground ml-1" />
              <select
                aria-label="Select project"
                value={activeProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="bg-transparent text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer pr-2"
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

          {/* AI REGENERATE BUTTON */}
          <Button
            onClick={handleRegenerate}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isLoading ? "Regenerating..." : "Regenerate Blueprint with AI"}</span>
          </Button>
        </div>
      </div>

      {/* Refinement Prompt Bar */}
      <div className="bg-card/70 border border-border rounded-xl p-3 flex flex-col sm:flex-row items-center gap-3">
        <div className="text-xs font-medium text-muted-foreground shrink-0 flex items-center gap-1.5 pl-2">
          <Zap className="w-3.5 h-3.5 text-primary" />
          <span>Architecture Focus:</span>
        </div>
        <input
          type="text"
          aria-label="Architecture focus"
          value={customTopologyFocus}
          onChange={(e) => setCustomTopologyFocus(e.target.value)}
          placeholder="e.g. Microservices vs Modular Monolith, AWS ECS Fargate, pgvector embeddings..."
          className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleRegenerate();
          }}
        />
        <Button
          onClick={handleRegenerate}
          disabled={isLoading}
          size="sm"
          variant="secondary"
          className="shrink-0 text-xs h-8 bg-secondary hover:bg-secondary text-secondary-foreground"
        >
          Re-architect
        </Button>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm font-medium">Synthesizing System Architecture Blueprint with AI Gateway...</span>
          <span className="text-xs text-muted-foreground">Generating Mermaid data flow, database schemas, and REST endpoints</span>
        </div>
      ) : !blueprint ? (
        <div className="bg-card/50 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <Network className="w-12 h-12 text-muted-foreground mx-auto" />
          <h3 className="text-lg font-bold text-foreground">
            No Architecture Blueprint Available
          </h3>
          <p className="text-xs text-muted-foreground">
            Click &quot;Regenerate Blueprint with AI&quot; to synthesize system architecture models.
          </p>
          <Button
            onClick={handleRegenerate}
            className="bg-primary hover:bg-primary/90 text-xs font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Sparkles className="w-3.5 h-3.5 mr-2" />
            Synthesize Blueprint Now
          </Button>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Navigation Tabs */}
          <div
            role="group"
            aria-label="Blueprint sections"
            className="flex flex-wrap items-center gap-2 border-b border-border pb-2"
          >
            {[
              { id: "topology", label: "System Topology & Diagram", icon: Server },
              { id: "apis", label: "API Endpoints", icon: Code2 },
              { id: "database", label: "Database Entities", icon: Database },
              { id: "security", label: "Security & Isolation", icon: Shield },
              { id: "cloud_costs", label: "Cloud Cost Estimator", icon: DollarSign },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-card"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: System Topology & Live Mermaid Diagram */}
          {activeTab === "topology" && (
            <div className="space-y-6">
              {/* Topology Layers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(blueprint.topology || {}).map(([layerKey, val]) => (
                  <div
                    key={layerKey}
                    className="bg-card/80 border border-border rounded-xl p-4 space-y-1.5"
                  >
                    <span className="text-[10px] font-mono uppercase text-primary font-bold tracking-wider">
                      {layerKey.replace(/_/g, " ")}
                    </span>
                    <div className="font-semibold text-xs text-foreground">
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Live Interactive Mermaid Diagram Component */}
              <MermaidViewer
                chart={blueprint.mermaid_diagram || "graph TD; Client-->APIGateway; APIGateway-->Database;"}
                title={`${blueprint.title || "System"} Architectural Data Flow`}
              />
            </div>
          )}

          {/* TAB 2: API Specifications */}
          {activeTab === "apis" && (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4 overflow-x-auto">
              <h3 className="text-base font-bold text-foreground border-b border-border pb-3">
                RESTful API Endpoint Registry
              </h3>

              <table className="w-full text-left text-xs text-foreground/90">
                <thead>
                  <tr className="border-b border-border text-[11px] font-mono uppercase text-muted-foreground">
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Endpoint Route</th>
                    <th className="py-3 px-4">Functionality</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono">
                  {(blueprint.api_endpoints || []).map((ep, idx) => (
                    <tr key={idx} className="hover:bg-secondary/30">
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            ep.method === "GET"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : ep.method === "POST"
                                ? "bg-primary/10 text-primary border border-primary/20"
                                : ep.method === "PATCH"
                                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                  : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}
                        >
                          {ep.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-foreground font-semibold">
                        {ep.path}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-sans">
                        {ep.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: Database Entity Models */}
          {activeTab === "database" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(blueprint.database_entities || []).map((tbl, i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center gap-2 border-b border-border pb-2">
                    <Database className="w-4 h-4 text-amber-400" />
                    <h4 className="font-mono font-bold text-sm text-foreground">
                      {tbl.table}
                    </h4>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {tbl.description}
                  </p>
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] uppercase font-mono text-muted-foreground">
                      Columns:
                    </span>
                    <ul className="space-y-0.5 text-xs font-mono text-foreground/90">
                      {(tbl.columns || []).map((col, cIdx) => (
                        <li key={cIdx} className="text-muted-foreground text-[11px]">
                          • {col}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Security & Isolation */}
          {activeTab === "security" && (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-foreground border-b border-border pb-3 flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                <span>Security Controls &amp; Multi-Tenant Boundary</span>
              </h3>

              <div className="space-y-3 pt-2">
                {(blueprint.security_specifications || []).map((sec, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-background border border-border/80 p-3.5 rounded-xl"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span className="text-xs text-foreground/90 leading-relaxed">
                      {sec}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: Cloud Cost Estimator */}
          {activeTab === "cloud_costs" && (
            <div className="space-y-6">
              <CloudCostEstimator />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
