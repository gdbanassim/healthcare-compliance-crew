import asyncio
import json
import re
import uuid
from datetime import datetime
from typing import AsyncGenerator

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.crew.crew import build_crew
from app.schemas.models import (
    GapAnalysis,
    PolicyDocument,
    RegulatoryUpdate,
    ScanCreate,
    ScanEvent,
    ScanRecord,
)
from app.store import scan_store
from app.utils.phi_detector import detect_phi
from app.config import get_settings

settings = get_settings()
router = APIRouter(prefix="/api/compliance", tags=["Compliance"])

# Limit concurrent crew runs
_semaphore = asyncio.Semaphore(settings.MAX_CONCURRENT_SCANS)


# ── Helpers ──────────────────────────────────────────────────

def _extract_json(text: str) -> list | dict | None:
    """Parse JSON from raw agent output (handles markdown code blocks)."""
    try:
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        pass

    # Strip markdown code fences
    match = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", text)
    if match:
        try:
            return json.loads(match.group(1))
        except (json.JSONDecodeError, TypeError):
            pass

    # Grab first JSON array or object
    for pattern in (r"(\[[\s\S]+\])", r"(\{[\s\S]+\})"):
        match = re.search(pattern, text)
        if match:
            try:
                return json.loads(match.group(1))
            except (json.JSONDecodeError, TypeError):
                continue

    return None


def _sse(event: ScanEvent) -> str:
    return f"data: {event.model_dump_json()}\n\n"


# ── Routes ───────────────────────────────────────────────────

@router.post("/scans", status_code=201)
async def create_scan(payload: ScanCreate) -> dict:
    """Create a scan record and return its ID immediately."""
    scan = ScanRecord(
        organization_name=payload.organization_name,
        time_period=payload.time_period,
    )
    scan_store.create(scan)
    return {"scan_id": scan.id, "status": scan.status}


@router.get("/scans/{scan_id}/stream")
async def stream_scan(scan_id: str) -> StreamingResponse:
    """
    SSE endpoint — streams real-time agent progress while running the crew.
    Connect with EventSource or fetch + ReadableStream on the frontend.
    """
    scan = scan_store.get(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    if scan.status not in ("pending", "running"):
        raise HTTPException(
            status_code=400,
            detail=f"Scan already in status: {scan.status}",
        )

    async def generate() -> AsyncGenerator[str, None]:
        async with _semaphore:
            # ── Update status ────────────────────────────────
            scan.status = "running"
            scan_store.update(scan)

            # ── Progress milestones ──────────────────────────
            steps = [
                ("agent_start", "Regulation Monitor Agent",
                 "🔍 Scanning HIPAA, FDA, CMS regulatory sources...", 10),
                ("agent_start", "Impact Assessment Agent",
                 "📊 Performing compliance gap analysis...", 35),
                ("agent_start", "Policy Writer Agent",
                 "📝 Drafting compliance policy documents...", 60),
                ("agent_start", "QA Review Agent",
                 "✅ Reviewing and validating all policies...", 85),
            ]

            for event_type, agent, message, progress in steps:
                yield _sse(ScanEvent(
                    event_type=event_type,
                    agent=agent,
                    message=message,
                    progress=progress,
                ))
                await asyncio.sleep(0.05)

            try:
                # ── Run crew in thread pool ──────────────────
                crew = build_crew(
                    organization_name=scan.organization_name,
                    time_period=scan.time_period,
                )
                loop = asyncio.get_event_loop()
                result = await loop.run_in_executor(
                    None, lambda: crew.kickoff()
                )

                yield _sse(ScanEvent(
                    event_type="task_complete",
                    message="Parsing agent outputs...",
                    progress=92,
                ))

                outputs = result.tasks_output

                # ── Parse Task 1: Regulatory Updates ────────
                if len(outputs) >= 1:
                    safe = detect_phi(outputs[0].raw).sanitized_text
                    data = _extract_json(safe)
                    if isinstance(data, list):
                        for item in data:
                            if not isinstance(item, dict):
                                continue
                            try:
                                scan.regulatory_updates.append(
                                    RegulatoryUpdate(
                                        regulation_id=str(item.get("regulation_id", "UNKNOWN"))[:100],
                                        title=str(item.get("title", "Untitled"))[:500],
                                        source_authority=str(item.get("source_authority", ""))[:200],
                                        effective_date=str(item.get("effective_date", ""))[:50] or None,
                                        summary=str(item.get("summary", "")),
                                        affected_entities=item.get("affected_entities", []),
                                        compliance_deadline=str(item.get("compliance_deadline", ""))[:50] or None,
                                        risk_level=str(item.get("risk_level", "medium")).lower(),
                                        source_url=str(item.get("source_url", ""))[:2048] or None,
                                    )
                                )
                            except Exception:
                                continue

                # ── Parse Task 2: Gap Analysis ───────────────
                if len(outputs) >= 2:
                    safe = detect_phi(outputs[1].raw).sanitized_text
                    data = _extract_json(safe)
                    if isinstance(data, list):
                        for item in data:
                            if not isinstance(item, dict):
                                continue
                            try:
                                scan.gap_analyses.append(
                                    GapAnalysis(
                                        gap_id=str(item.get("gap_id", str(uuid.uuid4())))[:100],
                                        regulation_reference=str(item.get("regulation_reference", ""))[:200],
                                        current_state=str(item.get("current_state", "")),
                                        required_state=str(item.get("required_state", "")),
                                        affected_departments=item.get("affected_departments", []),
                                        affected_systems=item.get("affected_systems", []),
                                        risk_score=min(10, max(1, int(item.get("risk_score", 5)))),
                                        remediation_effort_hours=max(0, int(item.get("remediation_effort_hours", 0))),
                                        responsible_party=str(item.get("responsible_party", ""))[:200] or None,
                                        deadline=str(item.get("deadline", ""))[:50] or None,
                                    )
                                )
                            except Exception:
                                continue

                # ── Parse Task 3: Policy Documents ──────────
                if len(outputs) >= 3:
                    safe = detect_phi(outputs[2].raw).sanitized_text
                    data = _extract_json(safe)
                    if isinstance(data, list):
                        for item in data:
                            if not isinstance(item, dict):
                                continue
                            try:
                                scan.policy_documents.append(
                                    PolicyDocument(
                                        policy_id=str(item.get("policy_id", str(uuid.uuid4())))[:100],
                                        title=str(item.get("title", "Untitled Policy"))[:500],
                                        version=str(item.get("version", "1.0"))[:20],
                                        effective_date=str(item.get("effective_date", ""))[:50] or None,
                                        regulatory_references=item.get("regulatory_references", []),
                                        content=str(item.get("content", "")),
                                        review_date=str(item.get("review_date", ""))[:50] or None,
                                        qa_passed=False,
                                    )
                                )
                            except Exception:
                                continue

                # ── Mark QA passed for passing policies ──────
                if len(outputs) >= 4:
                    qa_data = _extract_json(outputs[3].raw)
                    if isinstance(qa_data, dict):
                        reviews = qa_data.get("reviews", [])
                        passed_ids = {
                            r["policy_id"]
                            for r in reviews
                            if isinstance(r, dict) and r.get("qa_passed")
                        }
                        for p in scan.policy_documents:
                            if p.policy_id in passed_ids:
                                p.qa_passed = True

                # ── Finalize ─────────────────────────────────
                scan.status = "completed"
                scan.completed_at = datetime.utcnow().isoformat()
                scan_store.update(scan)

                yield _sse(ScanEvent(
                    event_type="scan_done",
                    message="✅ Compliance scan completed successfully!",
                    progress=100,
                    data={"scan_id": scan_id},
                ))

            except Exception as exc:
                scan.status = "failed"
                scan.error = str(exc)[:500]
                scan_store.update(scan)
                yield _sse(ScanEvent(
                    event_type="error",
                    message=f"Scan failed: {str(exc)[:200]}",
                    progress=0,
                ))

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.get("/scans")
async def list_scans() -> list[dict]:
    """Return all scans (summary, no full content)."""
    return [
        {
            "id": s.id,
            "organization_name": s.organization_name,
            "time_period": s.time_period,
            "status": s.status,
            "created_at": s.created_at,
            "completed_at": s.completed_at,
            "total_updates": len(s.regulatory_updates),
            "total_gaps": len(s.gap_analyses),
            "total_policies": len(s.policy_documents),
        }
        for s in scan_store.list_all()
    ]


@router.get("/scans/{scan_id}")
async def get_scan(scan_id: str) -> dict:
    """Return full scan report."""
    scan = scan_store.get(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    return {
        "id": scan.id,
        "organization_name": scan.organization_name,
        "time_period": scan.time_period,
        "status": scan.status,
        "error": scan.error,
        "created_at": scan.created_at,
        "completed_at": scan.completed_at,
        "total_high_risk": scan.total_high_risk,
        "total_medium_risk": scan.total_medium_risk,
        "total_low_risk": scan.total_low_risk,
        "regulatory_updates": [u.model_dump() for u in scan.regulatory_updates],
        "gap_analyses": [g.model_dump() for g in scan.gap_analyses],
        "policy_documents": [p.model_dump() for p in scan.policy_documents],
    }


@router.delete("/scans/{scan_id}", status_code=204)
async def delete_scan(scan_id: str) -> None:
    """Delete a scan from memory."""
    deleted = scan_store.delete(scan_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Scan not found")


@router.get("/health")
async def health() -> dict:
    return {"status": "ok", "total_scans": len(scan_store.list_all())}