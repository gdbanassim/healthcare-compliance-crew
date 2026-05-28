from crewai import Task
from app.crew.agents import (
    compliance_qa_agent,
    impact_assessment_agent,
    policy_writer_agent,
    regulation_monitor_agent,
)
from app.crew.guardrails import (
    validate_gap_analysis,
    validate_no_phi,
    validate_policy_document,
    validate_regulatory_citations,
)


def build_tasks(
    organization_name: str,
    time_period: str,
) -> tuple[list, list]:
    """
    Instantiate agents and tasks.
    Returns (agents, tasks).
    """
    reg_agent    = regulation_monitor_agent()
    gap_agent    = impact_assessment_agent()
    writer_agent = policy_writer_agent()
    qa_agent     = compliance_qa_agent()

    # ── Task 1: Regulatory Scan ─────────────────────────────
    scan_task = Task(
        description=(
            f"Scan regulatory sources for healthcare compliance changes "
            f"published in the last {time_period}. "
            f"Target organization: {organization_name}.\n\n"
            "Focus areas:\n"
            "1. HIPAA Security Rule amendments (45 CFR Part 164)\n"
            "2. 42 CFR Part 2 enforcement updates\n"
            "3. CMS Conditions of Participation (42 CFR Part 482)\n"
            "4. FDA AI/ML medical device guidance\n"
            "5. State-level healthcare AI laws (CA, WA, TX, NY)\n"
            "6. Joint Commission accreditation updates\n\n"
            "Return a JSON array. Each element must have:\n"
            "regulation_id, title, source_authority, effective_date, "
            "summary, affected_entities (array), compliance_deadline, "
            "risk_level (high|medium|low), source_url.\n\n"
            "CRITICAL: Do NOT include any real patient data or PHI."
        ),
        expected_output=(
            "A valid JSON array of regulatory update objects with fields: "
            "regulation_id, title, source_authority, effective_date, summary, "
            "affected_entities, compliance_deadline, risk_level, source_url."
        ),
        agent=reg_agent,
        guardrail=validate_regulatory_citations,
    )

    # ── Task 2: Gap Analysis ────────────────────────────────
    gap_task = Task(
        description=(
            f"Using the regulatory updates found, perform a gap analysis "
            f"for {organization_name}.\n\n"
            "For each update analyze:\n"
            "1. What the regulation requires (required_state)\n"
            "2. Typical current state for this type of organization (current_state)\n"
            "3. Affected departments (IT, Clinical, Admin, Legal, HR)\n"
            "4. Affected systems (EHR, PACS, billing, access control)\n"
            "5. Risk score 1-10 (penalty severity × deadline urgency)\n"
            "6. Remediation effort in hours\n"
            "7. Recommended responsible party\n\n"
            "Return a JSON array. Each element must have:\n"
            "gap_id, regulation_reference, current_state, required_state, "
            "affected_departments, affected_systems, risk_score, "
            "remediation_effort_hours, responsible_party, deadline.\n\n"
            "CRITICAL: Do NOT include any real patient data or PHI."
        ),
        expected_output=(
            "A valid JSON array of gap analysis objects with fields: "
            "gap_id, regulation_reference, current_state, required_state, "
            "affected_departments, affected_systems, risk_score (1-10), "
            "remediation_effort_hours, responsible_party, deadline."
        ),
        agent=gap_agent,
        context=[scan_task],
        guardrail=validate_gap_analysis,
    )

    # ── Task 3: Policy Drafting ─────────────────────────────
    policy_task = Task(
        description=(
            f"Draft compliance policy documents for {organization_name} "
            "addressing all high and medium priority gaps.\n\n"
            "Each policy MUST include these sections:\n"
            "1. Purpose\n"
            "2. Scope\n"
            "3. Definitions\n"
            "4. Policy Statement\n"
            "5. Procedures (step-by-step)\n"
            "6. Responsibilities (by role)\n"
            "7. Enforcement\n"
            "8. Review Schedule\n\n"
            "Each policy must also include proper CFR citations, "
            "effective date, next review date, and version (start at 1.0).\n\n"
            "Return a JSON array. Each element must have:\n"
            "policy_id, title, version, effective_date, "
            "regulatory_references (array), content (full policy text), "
            "review_date.\n\n"
            "CRITICAL: Use ONLY fictional example data. "
            "NEVER include real patient names, SSNs, MRNs, DOBs, or any PHI."
        ),
        expected_output=(
            "A valid JSON array of policy document objects with fields: "
            "policy_id, title, version, effective_date, "
            "regulatory_references, content, review_date."
        ),
        agent=writer_agent,
        context=[gap_task],
        guardrail=validate_policy_document,
    )

    # ── Task 4: QA Review ──────────────────────────────────
    qa_task = Task(
        description=(
            f"Perform quality assurance review of all drafted policies "
            f"for {organization_name}.\n\n"
            "For EACH policy verify:\n"
            "1. All CFR citations are valid and correctly formatted\n"
            "2. All required sections are present\n"
            "3. No internal contradictions\n"
            "4. Regulatory requirements accurately described\n"
            "5. Language is clear and actionable\n"
            "6. Effective dates and review schedules present\n"
            "7. No PHI or real patient data included\n\n"
            "Return a JSON object with:\n"
            "reviews (array of {policy_id, qa_passed, issues, recommendations}), "
            "overall_pass_rate (0-100), summary (string)."
        ),
        expected_output=(
            "A JSON object with 'reviews' array (each: policy_id, qa_passed bool, "
            "issues array, recommendations array), 'overall_pass_rate' number, "
            "and 'summary' string."
        ),
        agent=qa_agent,
        context=[policy_task, gap_task],
        guardrail=validate_no_phi,
    )

    agents = [reg_agent, gap_agent, writer_agent, qa_agent]
    tasks  = [scan_task, gap_task, policy_task, qa_task]
    return agents, tasks