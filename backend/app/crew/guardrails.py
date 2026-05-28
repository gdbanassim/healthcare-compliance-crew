import re
from crewai.tasks.task_output import TaskOutput


# ── Valid HIPAA sections ─────────────────────────────────────
_VALID_HIPAA = {
    "164.302", "164.304", "164.306",
    "164.308", "164.310", "164.312",
    "164.314", "164.316",
}

_REQUIRED_POLICY_SECTIONS = [
    "purpose", "scope", "policy statement",
    "procedures", "responsibilities", "enforcement", "review",
]


def validate_regulatory_citations(
    output: TaskOutput,
) -> tuple[bool, str | TaskOutput]:
    raw = output.raw

    # Check HIPAA section numbers
    for section in re.findall(r"§?\s*164\.(\d{3})", raw):
        ref = f"164.{section}"
        if ref not in _VALID_HIPAA:
            return (
                False,
                f"Invalid HIPAA section §{ref} cited. "
                f"Valid sections: {sorted(_VALID_HIPAA)}. "
                f"Please correct and regenerate.",
            )

    # Must contain required keys
    for key in ("regulation_id", "title", "source_authority", "risk_level"):
        if key not in raw.lower():
            return (
                False,
                f"Missing required field '{key}' in output. "
                f"Please include all required fields.",
            )

    return (True, output)


def validate_gap_analysis(
    output: TaskOutput,
) -> tuple[bool, str | TaskOutput]:
    raw = output.raw.lower()

    if "risk_score" not in raw:
        return (False, "Gap analysis must include 'risk_score' (1-10) for each gap.")

    if "remediation" not in raw:
        return (False, "Gap analysis must include remediation recommendations.")

    if "affected_departments" not in raw:
        return (False, "Gap analysis must list 'affected_departments'.")

    return (True, output)


def validate_policy_document(
    output: TaskOutput,
) -> tuple[bool, str | TaskOutput]:
    raw_lower = output.raw.lower()

    missing = [s for s in _REQUIRED_POLICY_SECTIONS if s not in raw_lower]
    if missing:
        return (
            False,
            f"Policy document missing required sections: {missing}. "
            f"Add all sections and regenerate.",
        )

    has_citation = bool(
        re.search(r"\d+\s+CFR\s+(?:Part\s+)?\d+", output.raw, re.IGNORECASE)
        or re.search(r"HIPAA|FDA|CMS", output.raw, re.IGNORECASE)
    )
    if not has_citation:
        return (
            False,
            "Policy must include at least one regulatory citation. Add citations.",
        )

    return (True, output)


def validate_no_phi(
    output: TaskOutput,
) -> tuple[bool, str | TaskOutput]:
    from app.utils.phi_detector import detect_phi

    result = detect_phi(output.raw)
    if result.has_phi:
        return (
            False,
            f"PHI detected in output: {result.detected_types}. "
            f"Remove all patient data and use only fictional examples.",
        )

    return (True, output)