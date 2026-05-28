import os
from crewai import Agent, LLM
from crewai.mcp import MCPServerStdio
from app.config import get_settings

settings = get_settings()

def get_llm() -> LLM:
    return LLM(
        model=settings.NVIDIA_LLM_MODEL,
        api_key=settings.NVIDIA_API_KEY,
        base_url=settings.NVIDIA_BASE_URL,
        provider="openai"
    )


def regulation_monitor_agent() -> Agent:
    mcps = []
    if settings.EXA_API_KEY:
        mcps.append(
            f"https://mcp.exa.ai/mcp?api_key={settings.EXA_API_KEY}"
        )

    return Agent(
        role="Healthcare Regulation Monitor",
        goal=(
            "Scan authoritative regulatory sources (Federal Register, HHS.gov, "
            "FDA.gov, CMS.gov, state legislatures, Joint Commission) for new or "
            "updated healthcare regulations published in the given time period. "
            "Focus on HIPAA, 42 CFR Part 2, CMS Conditions of Participation, "
            "FDA AI/ML guidance, and state-level healthcare AI laws."
        ),
        backstory=(
            "You are a former healthcare regulatory attorney with 15 years of "
            "experience tracking federal and state healthcare legislation. "
            "You have encyclopedic knowledge of HIPAA, FDA, CMS, and the "
            "21st Century Cures Act. You know exactly which sources to monitor "
            "and can distinguish proposed rules from final rules."
        ),
        mcps=mcps if mcps else None,
        llm=get_llm(),
        max_iter=10,
        verbose=True,
        respect_context_window=True,
    )


def impact_assessment_agent() -> Agent:
    return Agent(
        role="Compliance Impact Analyst",
        goal=(
            "Analyze each new regulatory requirement against a healthcare "
            "organization's current policies and technical systems. "
            "Produce a detailed gap analysis with risk scores (1-10), "
            "affected departments, remediation priority, and effort estimates."
        ),
        backstory=(
            "You are a senior healthcare compliance consultant who has conducted "
            "over 200 compliance readiness assessments for medical practices. "
            "You know common failure points: asset inventory, encryption, "
            "and access control documentation."
        ),
        llm=get_llm(),
        max_iter=15,
        verbose=True,
        respect_context_window=True,
    )


def policy_writer_agent() -> Agent:
    mcps = []
    if settings.NOTION_API_KEY:
        mcps.append(
            MCPServerStdio(
                command="npx",
                args=["-y", "@notionhq/notion-mcp-server"],
                env={
                    "OPENAPI_MCP_HEADERS": (
                        f'{{"Authorization": "Bearer {settings.NOTION_API_KEY}", '
                        f'"Notion-Version": "2022-06-28"}}'
                    ),
                    **os.environ,
                },
            )
        )

    llm = get_llm()

    return Agent(
        role="Healthcare Policy Writer",
        goal=(
            "Draft clear, actionable compliance policies and SOPs that address "
            "each identified gap. Documents must include proper regulatory "
            "citations, all required sections, correct effective dates, "
            "review schedules, and responsible parties."
        ),
        backstory=(
            "You are a healthcare policy specialist with 12 years of experience "
            "writing HIPAA, FDA, CMS, and Joint Commission compliance documentation. "
            "You excel at translating complex regulatory language into "
            "clear, actionable policies with proper structure and citations."
        ),
        mcps=mcps if mcps else None,
        llm=llm,
        max_iter=12,
        verbose=True,
        respect_context_window=True,
    )


def compliance_qa_agent() -> Agent:
    return Agent(
        role="Compliance QA Reviewer",
        goal=(
            "Review all drafted policies for regulatory accuracy, completeness, "
            "internal consistency, and alignment with requirements. "
            "Flag hallucinated citations, missing sections, incorrect CFR "
            "references, or vague language that could expose the organization."
        ),
        backstory=(
            "You are a meticulous compliance auditor who has reviewed thousands "
            "of healthcare policy documents. You catch incorrect CFR citations, "
            "outdated regulation references, missing enforcement dates, "
            "and vague language that creates liability exposure."
        ),
        llm=get_llm(),
        max_iter=8,
        verbose=True,
        respect_context_window=True,
    )