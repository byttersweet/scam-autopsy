from typing import Any, Literal, Optional
from pydantic import BaseModel, Field, field_validator


RiskLevel = Literal["LOW", "SUSPICIOUS", "HIGH", "INCONCLUSIVE"]
SeverityLevel = Literal["LOW", "MEDIUM", "HIGH"]
TextInputType = Literal["text", "email"]
AllInputType = Literal["text", "email", "url", "image"]


class AnalyzeTextRequest(BaseModel):
    input_type: TextInputType = "text"
    content: str = Field(..., description="Suspicious message or email text to investigate.")
    language: str = Field(default="auto", max_length=32)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Submission cannot be empty. Paste the suspicious message or email text.")
        if len(cleaned) < 10:
            raise ValueError("Submission must be at least 10 characters long for meaningful analysis.")
        if len(cleaned) > 10000:
            raise ValueError("Submission exceeds the 10,000-character limit.")
        return cleaned


class AnalyzeUrlRequest(BaseModel):
    url: str = Field(..., description="Suspicious URL for structural forensic inspection.")
    language: str = Field(default="auto", max_length=32)

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("URL cannot be empty.")
        if len(cleaned) > 2048:
            raise ValueError("URL exceeds maximum length of 2,048 characters.")
        if " " in cleaned or "\n" in cleaned or "\r" in cleaned:
            raise ValueError("URL must not contain spaces or line breaks.")
        lowered = cleaned.lower()
        if not (lowered.startswith("http://") or lowered.startswith("https://")):
            raise ValueError("URL must start with http:// or https://.")
        return cleaned


class EvidenceItem(BaseModel):
    phrase: str = Field(..., min_length=1, max_length=500)
    type: str = Field(..., min_length=1, max_length=120)
    explanation: str = Field(..., min_length=1, max_length=600)
    severity: SeverityLevel
    verified_in_input: bool = True


class ManipulationTechnique(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    explanation: str = Field(..., min_length=1, max_length=600)


class AttackStep(BaseModel):
    step: int = Field(..., ge=1, le=10)
    title: str = Field(..., min_length=1, max_length=160)
    description: str = Field(..., min_length=1, max_length=600)
    supporting_evidence: Optional[str] = Field(default=None, max_length=400)


class AttackerObjectiveDetails(BaseModel):
    primary_objective: str
    induced_action: str
    targeted_assets: list[str] = Field(default_factory=list)
    potential_harm: str


class RuleIndicator(BaseModel):
    id: str
    label: str
    weight: int
    matched: bool
    detail: str


class ScoringBreakdown(BaseModel):
    deterministic_score: int = Field(..., ge=0, le=100)
    ai_assessment_score: int = Field(..., ge=0, le=100)
    final_risk_score: int = Field(..., ge=0, le=100)
    method: str


class ForensicReport(BaseModel):
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    confidence: float = Field(..., ge=0.0, le=1.0)
    scam_category: str = Field(..., min_length=1, max_length=160)
    detected_language: str = Field(default="English", max_length=64)
    summary: str = Field(..., min_length=1, max_length=600)
    evidence: list[EvidenceItem] = Field(default_factory=list)
    manipulation_techniques: list[ManipulationTechnique] = Field(default_factory=list)
    attacker_objective: str = Field(..., min_length=1, max_length=500)
    attacker_objective_details: AttackerObjectiveDetails
    attack_sequence: list[AttackStep] = Field(default_factory=list)
    recommended_actions: list[str] = Field(default_factory=list)
    uncertainty_notes: list[str] = Field(default_factory=list)
    rule_indicators: list[RuleIndicator] = Field(default_factory=list)
    scoring_breakdown: ScoringBreakdown
    url_inspection: Optional[dict[str, Any]] = None
    extracted_text: Optional[str] = None


class AnalyzeResponse(BaseModel):
    success: bool = True
    investigation_id: str
    created_at: str
    input_type: AllInputType
    input_preview: str
    is_demo_fallback: bool = False
    result: ForensicReport


class ErrorDetail(BaseModel):
    code: str
    message: str
    retryable: bool = True


class ErrorResponse(BaseModel):
    success: bool = False
    error: ErrorDetail


class SampleCase(BaseModel):
    id: str
    title: str
    scam_category: str
    short_description: str
    input_type: TextInputType
    content: str


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    service: str
    version: str
    gemini_configured: bool
    gemini_model: str
    config_issues: list[str] = Field(default_factory=list)
