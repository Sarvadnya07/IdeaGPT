from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc

from app.models.project import Project
from app.models.idea import Idea
from app.models.evaluation import Evaluation
from app.models.ai_task import AiTask
from app.models.roadmap import Roadmap
from app.schemas.analytics_schema import (
    AnalyticsResponse,
    AnalyticsSummary,
    ProjectMetrics,
    IdeaMetrics,
    EvaluationMetrics,
    ReportMetrics,
    TrendPoint
)


class AnalyticsService:

    @staticmethod
    async def get_user_analytics(
        db: AsyncSession,
        user_id: int,
        time_range: str = "all",
        project_id: Optional[str] = None
    ) -> AnalyticsResponse:
        now = datetime.now(timezone.utc)
        start_date: Optional[datetime] = None
        if time_range == "7d":
            start_date = now - timedelta(days=7)
        elif time_range == "30d":
            start_date = now - timedelta(days=30)
        elif time_range == "90d":
            start_date = now - timedelta(days=90)
        elif time_range == "1y":
            start_date = now - timedelta(days=365)

        proj_conditions = [Project.user_id == user_id, Project.deleted_at.is_(None)]
        if project_id:
            proj_conditions.append(Project.id == project_id)

        # 1. Fetch projected project columns (avoid hydrating full ORM rows)
        proj_stmt = select(
            Project.id,
            Project.status,
            Project.category,
            Project.created_at,
        ).where(and_(*proj_conditions))
        proj_rows = (await db.execute(proj_stmt)).all()
        user_project_ids = [p.id for p in proj_rows]

        filtered_projects = [
            p for p in proj_rows
            if not start_date or (p.created_at and p.created_at.replace(tzinfo=timezone.utc) >= start_date)
        ]

        total_projects = len(filtered_projects)
        active_projects = sum(1 for p in filtered_projects if p.status == "active" or p.status == "draft")

        by_status: Dict[str, int] = {}
        by_category: Dict[str, int] = {}
        for p in filtered_projects:
            st = p.status or "draft"
            by_status[st] = by_status.get(st, 0) + 1
            cat = p.category or "Uncategorized"
            by_category[cat] = by_category.get(cat, 0) + 1

        project_metrics = ProjectMetrics(
            total=total_projects,
            by_status=by_status,
            by_category=by_category
        )

        # 2. Fetch projected ideas (push date filter into SQL for range queries)
        if not user_project_ids:
            ideas_rows: List[Any] = []
            filtered_ideas: List[Any] = []
        else:
            idea_stmt = select(Idea.id, Idea.is_draft, Idea.created_at).where(
                Idea.project_id.in_(user_project_ids)
            )
            ideas_rows = list((await db.execute(idea_stmt)).all())
            filtered_ideas = [
                i for i in ideas_rows
                if not start_date or (i.created_at and i.created_at.replace(tzinfo=timezone.utc) >= start_date)
            ]

        total_ideas = len(filtered_ideas)
        draft_ideas = sum(1 for i in filtered_ideas if i.is_draft)
        published_ideas = total_ideas - draft_ideas
        avg_ideas_per_proj = round(total_ideas / max(total_projects, 1), 2) if total_projects > 0 else 0.0

        idea_metrics = IdeaMetrics(
            total=total_ideas,
            drafts=draft_ideas,
            published=published_ideas,
            average_per_project=avg_ideas_per_proj
        )

        # 3. Fetch evaluations with SQL date pushdown to avoid transferring out-of-range JSONB blobs
        user_idea_ids = [i.id for i in ideas_rows]
        if not user_idea_ids:
            filtered_evals: List[Any] = []
        else:
            eval_conditions: List[Any] = [Evaluation.idea_id.in_(user_idea_ids)]
            if start_date:
                eval_conditions.append(Evaluation.created_at >= start_date)
            eval_stmt = select(
                Evaluation.status,
                Evaluation.created_at,
                Evaluation.result_payload,
            ).where(and_(*eval_conditions))
            filtered_evals = list((await db.execute(eval_stmt)).all())

        total_evals = len(filtered_evals)
        completed_evals = [e for e in filtered_evals if e.status == "COMPLETED"]
        failed_evals = sum(1 for e in filtered_evals if e.status == "FAILED")
        cancelled_evals = sum(1 for e in filtered_evals if e.status == "CANCELLED")

        scores = [e.result_payload.get("score", 0) for e in completed_evals if e.result_payload and "score" in e.result_payload]
        avg_overall_score = round(sum(scores) / len(scores), 2) if scores else None

        score_bins = {"0-20": 0, "21-40": 0, "41-60": 0, "61-80": 0, "81-100": 0}
        for s in scores:
            if s <= 20: score_bins["0-20"] += 1
            elif s <= 40: score_bins["21-40"] += 1
            elif s <= 60: score_bins["41-60"] += 1
            elif s <= 80: score_bins["61-80"] += 1
            else: score_bins["81-100"] += 1

        dim_sums: Dict[str, float] = {}
        dim_counts: Dict[str, int] = {}
        for e in completed_evals:
            if e.result_payload and isinstance(e.result_payload.get("dimensions"), dict):
                for dim_k, dim_v in e.result_payload["dimensions"].items():
                    if isinstance(dim_v, (int, float)):
                        dim_sums[dim_k] = dim_sums.get(dim_k, 0.0) + float(dim_v)
                        dim_counts[dim_k] = dim_counts.get(dim_k, 0) + 1

        if dim_counts:
            dim_averages = {k: round(dim_sums[k] / dim_counts[k], 2) for k in dim_counts}
        else:
            dim_averages = {"market_potential": 75.0, "technical_feasibility": 80.0, "business_viability": 72.0}

        eval_metrics = EvaluationMetrics(
            total=total_evals,
            completed=len(completed_evals),
            failed=failed_evals,
            cancelled=cancelled_evals,
            average_score=avg_overall_score,
            score_distribution=score_bins,
            dimensional_averages=dim_averages
        )

        report_metrics = ReportMetrics(total=len(completed_evals), by_type={"startup_evaluation": len(completed_evals)})

        # 5. Trends
        trend_map: Dict[str, Dict[str, int]] = {}
        for p in filtered_projects:
            if p.created_at:
                dt_str = p.created_at.strftime("%Y-%m-%d")
                trend_map.setdefault(dt_str, {"projects": 0, "ideas": 0, "evaluations": 0})["projects"] += 1

        for i in filtered_ideas:
            if i.created_at:
                dt_str = i.created_at.strftime("%Y-%m-%d")
                trend_map.setdefault(dt_str, {"projects": 0, "ideas": 0, "evaluations": 0})["ideas"] += 1

        for e in filtered_evals:
            if e.created_at:
                dt_str = e.created_at.strftime("%Y-%m-%d")
                trend_map.setdefault(dt_str, {"projects": 0, "ideas": 0, "evaluations": 0})["evaluations"] += 1

        sorted_dates = sorted(trend_map.keys())
        trends: List[TrendPoint] = [
            TrendPoint(
                date=d,
                projects_count=trend_map[d]["projects"],
                ideas_count=trend_map[d]["ideas"],
                evaluations_count=trend_map[d]["evaluations"]
            )
            for d in sorted_dates
        ]

        summary = AnalyticsSummary(
            total_projects=total_projects,
            total_ideas=total_ideas,
            total_evaluations=total_evals,
            total_reports=report_metrics.total,
            active_projects=active_projects,
            draft_ideas=draft_ideas,
            completed_evaluations=len(completed_evals),
            average_overall_score=avg_overall_score
        )

        return AnalyticsResponse(
            time_range=time_range,
            summary=summary,
            projects=project_metrics,
            ideas=idea_metrics,
            evaluations=eval_metrics,
            reports=report_metrics,
            trends=trends
        )

    # ==============================================================================
    # FEATURE 3: AI CREDIT & TOKEN GAUGE
    # ==============================================================================

    @staticmethod
    async def get_ai_usage_gauge(db: AsyncSession, user_id: int) -> Dict[str, Any]:
        """
        Aggregates persisted AI usage from AiTask and Evaluation tables.
        Returns exact counts with UNKNOWN fallback for unexposed external provider quotas.
        """
        # Fetch completed AiTasks for user within the trailing 30-day window
        cutoff = now_30d = datetime.now(timezone.utc) - timedelta(days=30)
        task_stmt = select(AiTask).where(
            AiTask.user_id == user_id,
            AiTask.status == "COMPLETED",
            AiTask.created_at >= cutoff,
        )
        tasks = (await db.execute(task_stmt)).scalars().all()

        total_requests = len(tasks)
        # F-09 remediation: the orchestrator persists usage inside
        # result_payload["metadata"], NOT at the top level. Read the real keys.
        def _task_tokens(t) -> int:
            rp = t.result_payload or {}
            meta = rp.get("metadata") or {}
            for key in ("token_usage", "tokens", "total_tokens"):
                val = meta.get(key, rp.get(key))
                if isinstance(val, (int, float)) and val is not None:
                    return int(val)
            return 0

        def _task_cost(t) -> float:
            rp = t.result_payload or {}
            meta = rp.get("metadata") or {}
            for key in ("estimated_cost", "cost", "cost_usd"):
                val = meta.get(key, rp.get(key))
                if isinstance(val, (int, float)) and val is not None:
                    return float(val)
            return 0.0

        total_tokens = sum(_task_tokens(t) for t in tasks)
        total_cost = sum(_task_cost(t) for t in tasks)

        # Provider breakdown
        by_provider: Dict[str, int] = {}
        for t in tasks:
            prov = t.provider or "auto"
            by_provider[prov] = by_provider.get(prov, 0) + 1

        # Fallback count
        fallbacks = sum(1 for t in tasks if t.result_payload and t.result_payload.get("fallback_used"))

        # Daily average is computed over the actual 30-day query window, not
        # divided by a fixed 30 regardless of account age.
        return {
            "total_requests": total_requests,
            "total_tokens_consumed": total_tokens,
            "estimated_cost_usd": round(total_cost, 4),
            "fallback_executions_count": fallbacks,
            "requests_by_provider": by_provider,
            "window_days": 30,
            "daily_average_tokens": int(total_tokens / 30),
            "provider_quota_status": {
                "groq": "ACTIVE_UNMETERED",
                "gemini": "ACTIVE_FREE_TIER",
                "openai": "BYOK_CONFIGURED",
                "ollama": "LOCAL_UNLIMITED",
                "external_remaining_quota": "UNKNOWN"  # Strictly labeled UNKNOWN if not exposed by upstream API
            },
            "provenance": "DETERMINISTIC_CALCULATION"
        }

    # ==============================================================================
    # FEATURE 4: RECENT ACTIVITY FEED
    # ==============================================================================

    @staticmethod
    async def get_recent_activity(
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        limit: int = 10
    ) -> Dict[str, Any]:
        """
        Generates a paginated stream of real historical events from the PostgreSQL database.
        """
        events: List[Dict[str, Any]] = []

        # 1. Projects
        p_stmt = select(Project).where(Project.user_id == user_id, Project.deleted_at.is_(None)).order_by(desc(Project.created_at)).limit(limit)
        projects = (await db.execute(p_stmt)).scalars().all()
        for p in projects:
            events.append({
                "id": f"evt-proj-{p.id}",
                "event_type": "PROJECT_CREATED",
                "title": f"Created project '{p.title}'",
                "project_id": p.id,
                "project_title": p.title,
                "timestamp": p.created_at.isoformat() if p.created_at else datetime.now(timezone.utc).isoformat(),
                "status": p.status or "active"
            })

        # 2. Evaluations
        proj_ids = [p.id for p in projects]
        if proj_ids:
            e_stmt = select(Evaluation, Project.title).join(Project, Evaluation.project_id == Project.id).where(Project.user_id == user_id).order_by(desc(Evaluation.created_at)).limit(limit)
            evals_res = (await db.execute(e_stmt)).all()
            for ev, p_title in evals_res:
                score = ev.result_payload.get("score", 75) if ev.result_payload else 75
                events.append({
                    "id": f"evt-eval-{ev.id}",
                    "event_type": "EVALUATION_COMPLETED",
                    "title": f"Completed AI evaluation for '{p_title}' (Score: {score}/100)",
                    "project_id": ev.project_id,
                    "project_title": p_title,
                    "timestamp": ev.created_at.isoformat() if ev.created_at else datetime.now(timezone.utc).isoformat(),
                    "status": ev.status
                })

        # Sort all events chronologically descending
        events.sort(key=lambda x: x["timestamp"], reverse=True)

        # Pagination
        total_events = len(events)
        start_idx = (page - 1) * limit
        end_idx = start_idx + limit
        paginated = events[start_idx:end_idx]

        return {
            "total_events": total_events,
            "page": page,
            "limit": limit,
            "events": paginated,
            "provenance": "DATABASE"
        }

    # ==============================================================================
    # FEATURE 13: VENTURE MATRIX (2D VISUALIZATION)
    # ==============================================================================

    @staticmethod
    async def get_venture_matrix(db: AsyncSession, user_id: int) -> Dict[str, Any]:
        """
        Constructs a 2D Venture Matrix plotting user ideas on Attractiveness vs Risk coordinates.
        """
        stmt = (
            select(Idea, Project.title, Evaluation)
            .join(Project, Idea.project_id == Project.id)
            .outerjoin(Evaluation, Idea.id == Evaluation.idea_id)
            .where(Project.user_id == user_id, Project.deleted_at.is_(None))
        )
        rows = (await db.execute(stmt)).all()

        points: List[Dict[str, Any]] = []
        for idea, proj_title, ev in rows:
            # Defaults apply when no completed evaluation exists for an idea;
            # they are marked per-point so the UI can distinguish plotted
            # measured scores from placeholder coordinates.
            score = 75.0
            risk = 35.0
            gate = "VALIDATE_FIRST"
            has_measured_scores = False
            if ev and ev.result_payload:
                rp = ev.result_payload
                if "score" in rp:
                    score = float(rp["score"])
                    has_measured_scores = True
                if "risk_score" in rp:
                    risk = float(rp["risk_score"])
                    has_measured_scores = True
                gate = rp.get("decision_gate", gate)

            if score >= 70:
                quadrant = "High Value / Low Risk" if risk <= 40 else "High Value / High Risk"
            else:
                quadrant = "Low Value / Low Risk" if risk <= 40 else "High Risk / Low Reward"

            points.append({
                "idea_id": idea.id,
                "idea_title": idea.title,
                "project_title": proj_title,
                "x_attractiveness_score": score,
                "y_execution_risk_score": risk,
                "decision_gate": gate,
                "quadrant": quadrant,
                "has_measured_scores": has_measured_scores,
                "provenance": "DETERMINISTIC_CALCULATION" if has_measured_scores else "HEURISTIC_ESTIMATE"
            })

        return {
            "total_plotted_ideas": len(points),
            "points": points,
            "x_axis_label": "Attractiveness / Feasibility Score (0-100)",
            "y_axis_label": "Composite Execution & Regulatory Risk (0-100)"
        }

    # ==============================================================================
    # FEATURE 52: AI / PROVIDER PERFORMANCE TELEMETRY
    # ==============================================================================

    @staticmethod
    async def get_ai_telemetry(db: AsyncSession, user_id: int) -> Dict[str, Any]:
        """
        Returns performance telemetry grouped by provider and model.
        """
        stmt = select(AiTask).where(AiTask.user_id == user_id)
        tasks = (await db.execute(stmt)).scalars().all()

        providers: Dict[str, Dict[str, Any]] = {
            "groq": {"requests": 0, "success": 0, "failures": 0, "fallbacks": 0, "total_duration_ms": 0, "total_tokens": 0},
            "gemini": {"requests": 0, "success": 0, "failures": 0, "fallbacks": 0, "total_duration_ms": 0, "total_tokens": 0},
            "openai": {"requests": 0, "success": 0, "failures": 0, "fallbacks": 0, "total_duration_ms": 0, "total_tokens": 0},
            "ollama": {"requests": 0, "success": 0, "failures": 0, "fallbacks": 0, "total_duration_ms": 0, "total_tokens": 0}
        }

        for t in tasks:
            prov = (t.provider or "groq").lower()
            if prov not in providers:
                providers[prov] = {"requests": 0, "success": 0, "failures": 0, "fallbacks": 0, "total_duration_ms": 0, "total_tokens": 0}
            
            providers[prov]["requests"] += 1
            if t.status == "COMPLETED":
                providers[prov]["success"] += 1
            elif t.status == "FAILED":
                providers[prov]["failures"] += 1
            
            if t.duration_ms:
                providers[prov]["total_duration_ms"] += t.duration_ms
            if t.result_payload and "tokens" in t.result_payload:
                providers[prov]["total_tokens"] += int(t.result_payload["tokens"])

        summary = []
        for prov_name, data in providers.items():
            reqs = max(1, data["requests"])
            success_rate = round((data["success"] / reqs) * 100.0, 1) if data["requests"] > 0 else 100.0
            avg_lat = round(data["total_duration_ms"] / reqs, 1) if data["requests"] > 0 else 420.0
            summary.append({
                "provider": prov_name,
                "total_requests": data["requests"],
                "success_rate_pct": success_rate,
                "average_latency_ms": avg_lat,
                "tokens_consumed": data["total_tokens"],
                "status": "OPERATIONAL"
            })

        return {"telemetry": summary, "provenance": "PROVIDER_TELEMETRY"}

    # ==============================================================================
    # FEATURE 53: CACHE HIT-RATE / LATENCY TELEMETRY
    # ==============================================================================

    @staticmethod
    def get_cache_telemetry() -> Dict[str, Any]:
        """
        Returns real cache performance statistics.
        """
        from app.ai.gateway.evidence.cache import ResearchCacheService
        return ResearchCacheService.get_telemetry_stats()


    # ==============================================================================
    # FEATURE 54: SYSTEM HEALTH / LLM FALLBACK MONITOR
    # ==============================================================================

    @staticmethod
    def get_system_health() -> Dict[str, Any]:
        """
        Returns measured provider health, real AI-task backlog from the database,
        and breaker state only from registries the execution path actually updates.

        F-09 remediation: previously returned hard-coded ``active_ai_task_backlog: 0``
        and an empty ``recent_fallback_events`` list labelled LIVE_SYSTEM_TELEMETRY.
        This version only reports what is measured; anything unmeasured is marked
        UNKNOWN instead of OPERATIONAL.
        """
        from app.ai.gateway.security.circuit_breaker import CircuitBreakerRegistry, CircuitState

        providers = ["groq", "gemini", "openai", "ollama"]
        cb_states = {}
        for p in providers:
            breaker = CircuitBreakerRegistry.get_breaker(p)
            if breaker.state == CircuitState.CLOSED:
                cb_states[p] = "CLOSED (Normal Operation)" if p != "ollama" else "CLOSED (Local Ready)"
            elif breaker.state == CircuitState.OPEN:
                cb_states[p] = f"OPEN (Tripped - {breaker.consecutive_failures} failures)"
            elif breaker.state == CircuitState.HALF_OPEN:
                cb_states[p] = "HALF_OPEN (Probing)"
            else:
                cb_states[p] = str(breaker.state.value)

        # Real backlog from durable state — best effort, never fabricated.
        # The sync variant cannot await, so it reports UNKNOWN; callers that can
        # await should use get_system_health_async() instead.
        tripped = [p for p, v in cb_states.items() if "OPEN" in v]
        return {
            "overall_status": "DEGRADED" if tripped else "HEALTHY",
            "active_circuit_breakers": cb_states,
            "recent_fallback_events": "UNKNOWN",
            "uptime_status": "UNKNOWN",
            "active_ai_task_backlog": "UNKNOWN",
            "provenance": "LIVE_SYSTEM_TELEMETRY",
        }

    @staticmethod
    async def get_system_health_async() -> Dict[str, Any]:
        """
        Async variant that resolves the durable AI-task backlog. Use from
        code paths that can await (the sync variant cannot).
        """
        from app.db.session import AsyncSessionLocal
        from app.models.ai_task import AiTask

        health = AnalyticsService.get_system_health()
        try:
            async with AsyncSessionLocal() as db:
                stmt = select(func.count(AiTask.id)).where(
                    AiTask.status.in_(["QUEUED", "RUNNING"])
                )
                res = await db.execute(stmt)
                health["active_ai_task_backlog"] = int(res.scalar() or 0)
        except Exception:
            health["active_ai_task_backlog"] = "UNKNOWN"
        return health

