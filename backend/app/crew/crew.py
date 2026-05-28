from crewai import Crew, Process
from app.crew.tasks import build_tasks
from app.config import get_settings

settings = get_settings()


def build_crew(organization_name: str, time_period: str) -> Crew:
    agents, tasks = build_tasks(organization_name, time_period)

    return Crew(
        agents=agents,
        tasks=tasks,
        process=Process.sequential,
        memory=False,           # Off for HIPAA compliance
        verbose=True,
        max_rpm=settings.CREW_MAX_RPM,
        full_output=True,
        share_crew=False,       # Never share crew data externally
    )