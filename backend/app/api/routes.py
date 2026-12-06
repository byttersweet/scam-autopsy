from datetime import datetime, timezone
import os
import uuid
from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import JSONResponse

from app.core.config import Settings, get_settings, validate_startup_config
from app.data.samples import DEMO_FALLBACK_REPORT, SAMPLE_CASES
from app.schemas.investigation import (
    AnalyzeResponse,
    AnalyzeTextRequest,
    AnalyzeUrlRequest,
    HealthResponse,
    SampleCase,
)
from app.services.deterministic_analyzer import run_deterministic_analysis
from app.services.gemini_service import GeminiForensicService, GeminiServiceError
from app.services.risk_aggregator import build_forensic_report
from app.services.url_inspector import inspect_url_structure

router = APIRouter(prefix="/api/v1", tags=["forensics"])

MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_IMAGE_MIME_TYPES = {"image/png", "image/jpeg", "image/jpg"}
ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg"}


def get_gemini_service(settings: Settings = Depends(get_settings)) -> GeminiForensicService:
    return GeminiForensicService(settings=settings)


def _make_preview(text: str, max_len: int = 120) -> str:
    compact = " ".join(text.split())
    if len(compact) <= max_len:
        return compact
    return compact[: max_len - 3].rstrip() + "..."


@router.get("/health", response_model=HealthResponse)
async def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    issues = validate_startup_config(settings)
    return HealthResponse(
        status="ok" if not issues else "degraded",
        service="scam-autopsy-api",
        version="1.0.0",
        gemini_configured=settings.is_gemini_configured,
        gemini_model=settings.GEMINI_MODEL,
        config_issues=issues,
    )


@router.get("/samples", response_model=list[SampleCase])
async def list_samples() -> list[SampleCase]:
    return SAMPLE_CASES


@router.get("/samples/demo-fallback", response_model=AnalyzeResponse)
async def get_demo_fallback() -> AnalyzeResponse:
    """Explicitly labelled cached demonstration report for offline fallback only."""
    return AnalyzeResponse.model_validate(DEMO_FALLBACK_REPORT)


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_text(
    payload: AnalyzeTextRequest,
    ai_service: GeminiForensicService = Depends(get_gemini_service),
) -> AnalyzeResponse:
    deterministic = run_deterministic_analysis(payload.content)
    draft = await ai_service.analyze_text(
        input_type=payload.input_type,
        content=payload.content,
        language=payload.language,
        deterministic_summary=deterministic,
    )
    report = build_forensic_report(
        draft=draft,
        deterministic_result=deterministic,
        reference_text=payload.content,
        input_type=payload.input_type,
    )
    return AnalyzeResponse(
        success=True,
        investigation_id=str(uuid.uuid4()),
        created_at=datetime.now(timezone.utc).isoformat(),
        input_type=payload.input_type,
        input_preview=_make_preview(payload.content),
        is_demo_fallback=False,
        result=report,
    )


@router.post("/analyze/url", response_model=AnalyzeResponse)
async def analyze_url(
    payload: AnalyzeUrlRequest,
    ai_service: GeminiForensicService = Depends(get_gemini_service),
) -> AnalyzeResponse:
    inspection = inspect_url_structure(payload.url)
    deterministic = run_deterministic_analysis(payload.url, url_inspections=[inspection])
    draft = await ai_service.analyze_text(
        input_type="url",
        content=payload.url,
        language=payload.language,
        deterministic_summary=deterministic,
        url_inspection=inspection,
    )
    report = build_forensic_report(
        draft=draft,
        deterministic_result=deterministic,
        reference_text=payload.url,
        input_type="url",
        url_inspection=inspection,
    )
    return AnalyzeResponse(
        success=True,
        investigation_id=str(uuid.uuid4()),
        created_at=datetime.now(timezone.utc).isoformat(),
        input_type="url",
        input_preview=_make_preview(payload.url),
        is_demo_fallback=False,
        result=report,
    )


@router.post("/analyze/image", response_model=AnalyzeResponse)
async def analyze_image(
    file: UploadFile = File(...),
    language: str = Form(default="auto"),
    ai_service: GeminiForensicService = Depends(get_gemini_service),
) -> AnalyzeResponse | JSONResponse:
    filename = (file.filename or "").strip()
    ext = os.path.splitext(filename.lower())[1]
    content_type = (file.content_type or "").lower()

    if content_type not in ALLOWED_IMAGE_MIME_TYPES or ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise GeminiServiceError(
            code="INVALID_IMAGE_TYPE",
            message="Only PNG, JPG, or JPEG screenshot files are accepted.",
            status_code=400,
            retryable=False,
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise GeminiServiceError(
            code="EMPTY_IMAGE_FILE",
            message="Uploaded screenshot file is empty.",
            status_code=400,
            retryable=False,
        )
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise GeminiServiceError(
            code="IMAGE_TOO_LARGE",
            message="Screenshot exceeds the maximum allowed size of 5 MB.",
            status_code=413,
            retryable=False,
        )

    normalized_mime = "image/jpeg" if content_type == "image/jpg" else content_type
    draft = await ai_service.analyze_image(
        image_bytes=image_bytes,
        mime_type=normalized_mime,
        language=language,
    )
    extracted = draft.extracted_text or ""
    deterministic = run_deterministic_analysis(extracted)
    report = build_forensic_report(
        draft=draft,
        deterministic_result=deterministic,
        reference_text=extracted,
        input_type="image",
    )
    preview_source = extracted if extracted else f"Screenshot: {filename or 'uploaded-image'}"
    return AnalyzeResponse(
        success=True,
        investigation_id=str(uuid.uuid4()),
        created_at=datetime.now(timezone.utc).isoformat(),
        input_type="image",
        input_preview=_make_preview(preview_source),
        is_demo_fallback=False,
        result=report,
    )
