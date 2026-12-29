"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  TrendingUp,
  Layers,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Award,
  RefreshCw,
  Plus,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useProjects } from "@/hooks/useProjects";

export default function AnalyticsPage() {
  const [range, setRange] = useState<string>("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("all-projects");

  const { projectsQuery } = useProjects({ limit: 50 });
  const projects = projectsQuery.data?.items || [];

  const effectiveProjectId =
    selectedProjectId === "all-projects" ? undefined : selectedProjectId;

  const { analyticsQuery } = useAnalytics(range, effectiveProjectId);
  const data = analyticsQuery.data;

  const timeRangeTabs = [
    { id: "7d", label: "7 Days" },
    { id: "30d", label: "30 Days" },
    { id: "90d", label: "90 Days" },
    { id: "1y", label: "1 Year" },
    { id: "all", label: "All Time" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-6 md:p-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground font-medium text-sm mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Platform Intelligence & Performance</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Analytics & Insights
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Deterministic evaluation metrics, project velocity, score
            distributions, and creation trends.
          </p>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Time Range Tabs */}
          <Tabs value={range} onValueChange={setRange}>
            <div className="flex items-center bg-card border border-border rounded-lg p-1">
              <TabsList>
                {timeRangeTabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          </Tabs>

          {/* Project Filter */}
          {projects.length > 0 && (
            <Select
              value={selectedProjectId}
              onValueChange={(value) =>
                setSelectedProjectId(value === "all-projects" ? "all-projects" : value)
              }
            >
              <SelectGroup>
                <SelectLabel>Project</SelectLabel>
                <SelectTrigger aria-label="Project filter" className="w-[220px]">
                  <SelectValue placeholder="All Projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-projects">All Projects</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </SelectGroup>
            </Select>
          )}
        </div>
      </div>

      {/* Main Content View */}
      {analyticsQuery.isLoading ? (
        <div className="flex items-center justify-center py-24 text-muted-foreground gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-primary" />
          <span>Aggregating workspace analytics...</span>
        </div>
      ) : analyticsQuery.isError ? (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-8 text-center max-w-lg mx-auto my-12 space-y-3 text-destructive">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto" />
          <h3 className="text-lg font-semibold text-foreground">
            Failed to Load Analytics
          </h3>
          <p className="text-xs text-muted-foreground">
            An error occurred while deriving metric statistics from the backend
            server.
          </p>
          <button
            onClick={() => analyticsQuery.refetch()}
            className="px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Retry Query
          </button>
        </div>
      ) : !data || data.summary.total_projects === 0 ? (
        /* Empty State: 0 Projects / Data */
        <div className="bg-secondary/40 border border-border rounded-xl p-12 text-center max-w-lg mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-card flex items-center justify-center mx-auto text-muted-foreground">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">
            No Analytics Data Yet
          </h3>
          <p className="text-muted-foreground text-sm">
            Create your first project and run an evaluation to start tracking
            metrics and trends.
          </p>
          <Link
            href="/projects/new"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Project</span>
          </Link>
        </div>
      ) : (
        /* Populated Analytics Dashboard */
        <div className="space-y-8">
          {/* Top KPI Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Total Projects
                </CardTitle>
                <Layers className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {data.summary.total_projects}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-between pt-1">
                  <span>Active Workspace</span>
                  <span className="text-muted-foreground/80 font-mono">
                    {data.summary.active_projects} active
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Total Ideas
                </CardTitle>
                <Lightbulb className="w-4 h-4 text-amber-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {data.summary.total_ideas}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-between pt-1">
                  <span>Published vs Draft</span>
                  <span className="text-muted-foreground/80 font-mono">
                    {data.ideas.published} / {data.ideas.drafts}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Completed Evaluations
                </CardTitle>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">
                  {data.summary.completed_evaluations}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-between pt-1">
                  <span>Total Executions</span>
                  <span className="text-muted-foreground/80 font-mono">
                    {data.summary.total_evaluations}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Average Evaluation Score
                </CardTitle>
                <Award className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {data.summary.average_overall_score !== null
                    ? data.summary.average_overall_score
                    : "N/A"}
                  {data.summary.average_overall_score !== null && (
                    <span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      / 100
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground flex items-center justify-between pt-1">
                  <span>Criteria Standard</span>
                  <span className="text-primary/90 font-mono text-[11px]">
                    0 - 100 Scale
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Time-Series Activity Trend (Pure SVG) */}
          <Card className="bg-card">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span>Activity & Creation Trends</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Daily creation velocity for projects, ideas, and evaluations
                    over the selected range.
                  </p>
                </div>

                {/* Chart Legend */}
                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <span>Projects</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <span>Ideas</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span>Evaluations</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {data.trends.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground italic">
                  No activity trend records in selected date range.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-48 w-full flex items-end justify-between gap-2 border-b border-border pb-2">
                    {/* Trend maximum computed once, outside the per-point mapping. */}
                    {(() => {
                      const maxVal = Math.max(
                        1,
                        ...data.trends.map(
                          (t) =>
                            Math.max(
                              t.projects_count,
                              t.ideas_count,
                              t.evaluations_count,
                            ),
                        ),
                      );

                      return data.trends.map((pt) => {
                        const pHeight =
                          (pt.projects_count / maxVal) * 100;
                        const iHeight =
                          (pt.ideas_count / maxVal) * 100;
                        const eHeight =
                          (pt.evaluations_count / maxVal) * 100;

                        return (
                          <div
                            key={pt.date}
                            tabIndex={0}
                            aria-label={`${pt.date}: ${pt.projects_count} projects, ${pt.ideas_count} ideas, ${pt.evaluations_count} evaluations`}
                            className="flex-1 flex items-end justify-center gap-1 group relative h-full rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            {/* Tooltip */}
                            <div className="absolute -top-12 bg-secondary text-[10px] text-secondary-foreground p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity pointer-events-none z-10 whitespace-nowrap border border-border">
                              <div className="font-bold text-foreground mb-0.5">
                                {pt.date}
                              </div>
                              <div>Projects: {pt.projects_count}</div>
                              <div>Ideas: {pt.ideas_count}</div>
                              <div>Evaluations: {pt.evaluations_count}</div>
                            </div>

                            {/* Bar Segment: Projects */}
                            <div
                              className="w-2 bg-primary rounded-t transition-all duration-300 hover:bg-primary/90"
                              style={{ height: `${Math.max(pHeight, 4)}%` }}
                            />
                            {/* Bar Segment: Ideas */}
                            <div
                              className="w-2 bg-amber-500 rounded-t transition-all duration-300 hover:bg-amber-400"
                              style={{ height: `${Math.max(iHeight, 4)}%` }}
                            />
                            {/* Bar Segment: Evaluations */}
                            <div
                              className="w-2 bg-emerald-500 rounded-t transition-all duration-300 hover:bg-emerald-400"
                              style={{ height: `${Math.max(eHeight, 4)}%` }}
                            />
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* X-Axis Date Labels */}
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                    <span>{data.trends[0]?.date}</span>
                    {data.trends.length > 2 && (
                      <span>
                        {data.trends[Math.floor(data.trends.length / 2)]?.date}
                      </span>
                    )}
                    <span>{data.trends[data.trends.length - 1]?.date}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Detailed Metric Breakdowns Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score Range Distribution */}
            <Card className="bg-card">
              <CardHeader className="border-b border-border pb-3">
                <h3 className="text-base font-bold text-foreground">
                  Evaluation Score Range Distribution
                </h3>
              </CardHeader>
              <CardContent className="pt-1">
                <div className="space-y-4">
                  {Object.entries(
                    data.evaluations.score_distribution,
                  ).map(([rangeKey, count]) => {
                    const totalCompleted = Math.max(
                      data.evaluations.completed,
                      1,
                    );
                    const pct = Math.round(
                      (count / totalCompleted) * 100,
                    );

                    return (
                      <div key={rangeKey} className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="font-mono text-muted-foreground">
                            Score Range {rangeKey}
                          </span>
                          <span className="text-muted-foreground font-mono">
                            {count} evaluations ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Dimensional Averages */}
            <Card className="bg-card">
              <CardHeader className="border-b border-border pb-3">
                <h3 className="text-base font-bold text-foreground">
                  Dimensional Averages Breakdown
                </h3>
              </CardHeader>
              <CardContent className="pt-1">
                {Object.keys(
                  data.evaluations.dimensional_averages,
                ).length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground italic">
                    Run evaluations to calculate criteria averages across
                    dimensions.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(
                      data.evaluations.dimensional_averages,
                    ).map(([dimKey, avgScore]) => (
                      <div key={dimKey} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="capitalize text-muted-foreground font-medium">
                            {dimKey.replace("_", " ")}
                          </span>
                          <span className="font-mono text-primary font-semibold">
                            {avgScore} / 100
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary/90 rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(avgScore, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
