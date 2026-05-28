import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator


# ── Request Schemas ──────────────────────────────────────────

class ScanCreate(BaseModel):
    organization_name: str = Field(min_length=2, max_length=255)
    time_period: str = Field(
        default="30 days",
        pattern=r"^\d+ (days|weeks|months)$",
    )

    @field_validator("organization_name")
    @classmethod
    def sanitize_name(cls, v: str) -> str:
        for ch in ["<", ">", '"', "'", "&", "/"]:
            v = v.replace(ch, "")
        return v.strip()


# ── Core Data Schemas ────────────────────────────────────────

class RegulatoryUpdate(BaseModel):
    regulation_id: str
    title: str
    source_authority: str
    effective_date: Optional[str] = None
    summary: str
    affected_entities: list[str] = []
    compliance_deadline: Optional[str] = None
    risk_level: str = "medium"      # high | medium | low
    source_url: Optional[str] = None


class GapAnalysis(BaseModel):
    gap_id: str
    regulation_reference: str
    current_state: str
    required_state: str
    affected_departments: list[str] = []
    affected_systems: list[str] = []
    risk_score: int = Field(ge=1, le=10, default=5)
    remediation_effort_hours: int = Field(ge=0, default=0)
    responsible_party: Optional[str] = None
    deadline: Optional[str] = None


class PolicyDocument(BaseModel):
    policy_id: str
    title: str
    version: str = "1.0"
    effective_date: Optional[str] = None
    regulatory_references: list[str] = []
    content: str
    review_date: Optional[str] = None
    qa_passed: bool = False


# ── Scan State ───────────────────────────────────────────────

class ScanRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    organization_name: str
    time_period: str
    status: str = "pending"         # pending | running | completed | failed
    error: Optional[str] = None
    created_at: str = Field(
        default_factory=lambda: datetime.utcnow().isoformat()
    )
    completed_at: Optional[str] = None
    regulatory_updates: list[RegulatoryUpdate] = []
    gap_analyses: list[GapAnalysis] = []
    policy_documents: list[PolicyDocument] = []

    @property
    def total_high_risk(self) -> int:
        return sum(1 for u in self.regulatory_updates if u.risk_level == "high")

    @property
    def total_medium_risk(self) -> int:
        return sum(1 for u in self.regulatory_updates if u.risk_level == "medium")

    @property
    def total_low_risk(self) -> int:
        return sum(1 for u in self.regulatory_updates if u.risk_level == "low")


# ── SSE Event ────────────────────────────────────────────────

class ScanEvent(BaseModel):
    event_type: str   # agent_start | task_complete | scan_done | error
    agent: Optional[str] = None
    message: str
    progress: int = 0
    data: Optional[dict] = None