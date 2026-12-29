# Checkpoint C Recovery — Phase 1: Preserve Current State

**Captured at:** recovery start  
**Machine:** `C:\Users\ASUS\Desktop\01_STUDY_AND_DEVELOPMENT\STUDY\DEVELOPMENT\PROJECTS\IdeaGPT`  
**Branch:** `fix/ghcr-oci-label`  
**HEAD:** `1bca2b5e2f1c42e93aae0a114155aaa7b8cc6bcb`  
**HEAD message:** `fix(cloud): remove localhost API fallback, add Supabase asyncpg SSL & fail-closed readiness`

## 1) Git status inventory

- `git status --short` total lines: 122
- Tracked modified files: 42
- Untracked files: 95

## 2) Tracked modifications (full list)

- `apps/web/AGENTS.md`
- `apps/web/app/(auth)/layout.tsx`
- `apps/web/app/(dashboard)/ai-analysis/page.tsx`
- `apps/web/app/(dashboard)/compare/page.tsx`
- `apps/web/app/(dashboard)/dashboard/page.tsx`
- `apps/web/app/(dashboard)/projects/new/page.tsx`
- `apps/web/app/(dashboard)/reports/page.tsx`
- `apps/web/app/(dashboard)/settings/page.tsx`
- `apps/web/app/error.tsx`
- `apps/web/app/layout.tsx`
- `apps/web/app/not-found.tsx`
- `apps/web/app/page.tsx`
- `apps/web/components/decision/ElevatorPitchVariants.tsx`
- `apps/web/components/decision/InvestorRedFlags.tsx`
- `apps/web/components/decision/MoatAssessor.tsx`
- `apps/web/components/decision/RegulatoryRadar.tsx`
- `apps/web/components/decision/TamSamSomVisualizer.tsx`
- `apps/web/components/decision/UnitEconomicsCalculator.tsx`
- `apps/web/components/decision/VentureMatrix2D.tsx`
- `apps/web/components/execution/CloudCostEstimator.tsx`
- `apps/web/components/execution/MermaidViewer.tsx`
- `apps/web/components/landing/HeroIntelligenceCard.tsx`
- `apps/web/components/landing/InteractiveActionDemo.tsx`
- `apps/web/components/landing/LandingHeader.tsx`
- `apps/web/components/landing/LandingTechStack.tsx`
- `apps/web/components/landing/index.ts`
- `apps/web/components/layout/PageContainer.tsx`
- `apps/web/components/layout/Sidebar.tsx`
- `apps/web/components/layout/TopNav.tsx`
- `apps/web/components/shared/CommandPalette.tsx`
- `apps/web/components/ui/button.tsx`
- `apps/web/components/ui/card.tsx`
- `apps/web/components/ui/input.tsx`
- `apps/web/components/ui/pagination.tsx`
- `apps/web/components/ui/skeleton.tsx`
- `apps/web/components/ui/table.tsx`
- `apps/web/components/ui/textarea.tsx`
- `apps/web/proxy.ts`
- `apps/web/styles/tokens/colors.ts`
- `apps/web/styles/tokens/index.ts`
- `apps/web/styles/tokens/spacing.ts`
- `apps/web/styles/tokens/typography.ts`

## 3) Untracked files inventory

Untracked files were enumerated with `git ls-files --others --exclude-standard`. The full list is preserved below. This list is not an assertion of necessity.

### Route pages (new)

- `apps/web/app/(dashboard)/(work)/[id]/layout.tsx`
- `apps/web/app/about/page.tsx`
- `apps/web/app/api-docs/page.tsx`
- `apps/web/app/changelog/page.tsx`
- `apps/web/app/docs/page.tsx`
- `apps/web/app/faq/page.tsx`
- `apps/web/app/pricing/page.tsx`
- `apps/web/app/privacy/page.tsx`
- `apps/web/app/security/page.tsx`
- `apps/web/app/terms/page.tsx`

### Execution components (new)

- `apps/web/components/execution/AIPricingAlignment.tsx`
- `apps/web/components/execution/AIReasoningAgentAudit.tsx`
- `apps/web/components/execution/AgentSynthesisAudit.tsx`
- `apps/web/components/execution/ArchitectureBlueprint.tsx`
- `apps/web/components/execution/BriarRosePatterns.tsx`
- `apps/web/components/execution/BuildingBlockModel.tsx`
- `apps/web/components/execution/CodeSimilarityAudit.tsx`
- `apps/web/components/execution/ConciergeReview.tsx`
- `apps/web/components/execution/DefaultFallbackPricing.tsx`
- `apps/web/components/execution/ErrorHandlingMetrics.tsx`
- `apps/web/components/execution/EventMapB.tsx`
- `apps/web/components/execution/ExecutionTimelineVisual.tsx`
- `apps/web/components/execution/FeatureComparisonChart.tsx`
- `apps/web/components/execution/FeatureTable.tsx`
- `apps/web/components/execution/FlowArrowTrail.tsx`
- `apps/web/components/execution/FlowStateDiagram.tsx`
- `apps/web/components/execution/HeadDesignGuidance.tsx`
- `apps/web/components/execution/InsightRating.tsx`
- `apps/web/components/execution/InventoryAudit.tsx`
- `apps/web/components/execution/LostAndFoundDashboard.tsx`
- `apps/web/components/execution/OnboardingMatters.tsx`
- `apps/web/components/execution/PathToProduction.tsx`
- `apps/web/components/execution/PitchCriteriaCheck.tsx`
- `apps/web/components/execution/PitchDeckPreview.tsx`
- `apps/web/components/execution/ProConFeedback.tsx`
- `apps/web/components/execution/ProcessFlowVisualizer.tsx`
- `apps/web/components/execution/ProgressFlowCommon.tsx`
- `apps/web/components/execution/ProofOfConcept.tsx`
- `apps/web/components/execution/QualitativeDataTelemetry.tsx`
- `apps/web/components/execution/RecruiterScorecard.tsx`
- `apps/web/components/execution/ResearchArtifactOutline.tsx`
- `apps/web/components/execution/RiskMatrixCanvas.tsx`
- `apps/web/components/execution/RoadmapVisual.tsx`
- `apps/web/components/execution/STMVisualizer.tsx`
- `apps/web/components/execution/ScoringMeter.tsx`
- `apps/web/components/execution/SequenceDiagramCreator.tsx`
- `apps/web/components/execution/ShopAnalyticsCommon.tsx`
- `apps/web/components/execution/SlideCastPreview.tsx`
- `apps/web/components/execution/TeamTopology.tsx`
- `apps/web/components/execution/TechStackRecommender.tsx`
- `apps/web/components/execution/TechnicalComplexityScore.tsx`
- `apps/web/components/execution/TokenLimitPerformance.tsx`
- `apps/web/components/execution/TokenUsageTracker.tsx`
- `apps/web/components/execution/TrendChartVisual.tsx`
- `apps/web/components/execution/UXFeedbackForm.tsx`
- `apps/web/components/execution/VersionHistoryComparison.tsx`

### Execution sub-groups (new)

- `apps/web/components/execution/ai-reasoning/AICVisualizer.tsx`
- `apps/web/components/execution/ai-reasoning/DoubleCheckVisualizer.tsx`
- `apps/web/components/execution/ai-reasoning/DoubleCheckVisualizer.tsx.tsx`
- `apps/web/components/execution/ai-reasoning/PolyfitPowerVisualizer.tsx`
- `apps/web/components/execution/ai-reasoning/ShowAgeVisualizer.tsx`
- `apps/web/components/execution/ai-reasoning/index.ts`
- `apps/web/components/execution/feature-comparison/FeatureBuySellCompare.tsx`
- `apps/web/components/execution/feature-comparison/FeatureDeltaChart.tsx`
- `apps/web/components/execution/feature-comparison/FeaturePhasing.tsx`
- `apps/web/components/execution/feature-comparison/FeatureRelationshipMap.tsx`
- `apps/web/components/execution/feature-comparison/FeatureScoringRadarChart.tsx`
- `apps/web/components/execution/feature-comparison/FeatureTradeoffMatrix.tsx`
- `apps/web/components/execution/feature-comparison/index.ts`
- `apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx`

### Idea generation components (new)

- `apps/web/components/idea-generation/CommunityCardFallback.tsx`
- `apps/web/components/idea-generation/EstimationCard.tsx`
- `apps/web/components/idea-generation/ProductModuleIdeasFallback.tsx`
- `apps/web/components/idea-generation/ProductVisionCard.tsx`
- `apps/web/components/idea-generation/ProductVisionV2Card.tsx`

### Landing / layout / UI additions (new)

- `apps/web/components/landing/IDEGPT_TIMELINE.md`
- `apps/web/components/landing/InfoPageLayout.tsx`
- `apps/web/components/landing/main.scene.tsx`
- `apps/web/components/layout/Breadcrumb.tsx`
- `apps/web/components/ui/index.ts`
- `apps/web/components/ui/textfield.tsx`

### Hooks / lib / public / docs / packages (new)

- `apps/web/hooks/useReducedMotion.ts`
- `apps/web/lib/pricing-config.ts`
- `apps/web/public/snapshot-report.html`
- `docs/remediation/CLOUD_BACKEND_DEPLOYMENT_REPORT.md`
- `docs/remediation/VERCEL_DEPLOYMENT_REPAIR_REPORT.md`
- `packages/ui/src/components/content/ContentSection.tsx`

## 4) Existing user modifications observed

The tracked modifications in section 2 include prior user and prior checkpoint work. Examples I confirmed are real and diff-visible:

- `apps/web/app/(dashboard)/settings/page.tsx` — localStorage default provider/model restore + persist, delete-confirmation for BYOK revocation, accessibility id/label pairing, copy and class updates.
- `apps/web/app/(dashboard)/dashboard/page.tsx` — search, sort, grid/list view toggle, pinned vs standard sections, error + retry state, removal of old inline create-modal in favor of `/projects/new`.
- `apps/web/components/landing/*`, `apps/web/components/layout/*`, `apps/web/components/ui/*`, `apps/web/components/shared/CommandPalette.tsx`, `apps/web/proxy.ts`, token files, and `AGENTS.md`.

These are preserved. I did not stage, reset, or rewrite them in this phase.

## 5) Recoverable checkpoint approach

I did not use `git reset --hard`, `git clean -fd`, destructive checkout, blanket deletion, or force push.

Instead, the state is preserved by:

- this document
- the existing working tree and index
- the existing branch and HEAD

If a later repair step needs a safety net, I will create one using non-destructive means only (for example, a temporary backup branch or a stashed snapshot) and only after I have read the current state back.

## 6) Immediate next step

Proceed to Phase 2 to investigate the modified-but-no-diff files and the untracked file structure before any repair.
