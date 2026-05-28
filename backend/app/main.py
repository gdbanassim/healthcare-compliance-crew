import os
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.compliance import router as compliance_router
from app.config import get_settings

# Disable CrewAI telemetry for HIPAA compliance
os.environ["OTEL_SDK_DISABLED"] = "true"

settings = get_settings()

app = FastAPI(
    title="Healthcare Compliance Crew API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url=None,
)

# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# ── Global Error Handler ─────────────────────────────────────
@app.exception_handler(Exception)
async def global_error_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal server error"},
    )

# ── Routers ──────────────────────────────────────────────────
app.include_router(compliance_router)