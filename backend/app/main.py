from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes import router
from app.core.config import get_settings, validate_startup_config
from app.core.rate_limit import (
    SlidingWindowRateLimiter,
    get_client_ip,
    rate_limit_exceeded_response,
)
from app.services.gemini_service import GeminiServiceError

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("scam_autopsy.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    issues = validate_startup_config(settings)
    if issues:
        logger.warning("SCAM AUTOPSY backend started with %d configuration warning(s).", len(issues))
    else:
        logger.info("SCAM AUTOPSY backend ready (model=%s, env=%s).", settings.GEMINI_MODEL, settings.APP_ENV)
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    limiter = SlidingWindowRateLimiter(max_requests_per_minute=max(1, settings.API_RATE_LIMIT))

    app = FastAPI(
        title="SCAM AUTOPSY API",
        description="AI-Powered Digital Forensics & Scam Intelligence Platform API",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )

    @app.middleware("http")
    async def rate_limit_middleware(request: Request, call_next):
        if request.url.path.startswith("/api/v1/analyze") and request.method == "POST":
            allowed, retry_after = limiter.is_allowed(get_client_ip(request))
            if not allowed:
                return rate_limit_exceeded_response(retry_after)
        return await call_next(request)

    @app.exception_handler(GeminiServiceError)
    async def gemini_error_handler(_: Request, exc: GeminiServiceError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "retryable": exc.retryable,
                },
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = exc.errors()
        first_msg = "Invalid request input."
        if errors:
            raw_msg = str(errors[0].get("msg", first_msg))
            first_msg = raw_msg.replace("Value error, ", "")
        return JSONResponse(
            status_code=422,
            content={
                "success": False,
                "error": {
                    "code": "INVALID_INPUT",
                    "message": first_msg,
                    "retryable": False,
                },
            },
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_error_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": f"HTTP_{exc.status_code}",
                    "message": str(exc.detail),
                    "retryable": exc.status_code >= 500,
                },
            },
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(_: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled server exception: %s", exc)
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred during the investigation.",
                    "retryable": True,
                },
            },
        )

    app.include_router(router)
    return app


app = create_app()
