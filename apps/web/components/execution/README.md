# execution

This directory contains request-focused components used in the IdeaGPT workspace. It is not a package boundary; the components live here for organizational convenience and import from `@/components/...` in the app.

## Purpose

Components here are typically used to render AI-backed analysis artifacts, decision summaries, and execution-facing widgets in dashboard workspaces. They are meant to stay close to the request flow rather than platform-level layout primitives.

## Naming

- Prefer file names that describe the request artifact: `ResearchArtifactOutline`, `RoadmapVisualizer`, `RiskMatrixCanvas`, `FlowStateDiagram`, and similar.
- Avoid generic names when the component is tied to a specific workflow.

## Conventions

- Stay “[use client]” when the component needs browser interactivity.
- Keep workspace-specific mock data isolated from the component interface where practical.
- Reuse the shared UI primitives from `@/components/ui` instead of rewriting common controls.

## Maintenance

If a component here grows into a broader shared primitive, move it toward the UI package rather than keeping it request-specific.
