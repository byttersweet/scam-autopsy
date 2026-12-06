import re
from typing import Any
from app.schemas.investigation import RuleIndicator
from app.services.url_inspector import inspect_url_structure

URL_REGEX = re.compile(r"https?://[^\s<>\"'()]+", re.IGNORECASE)

FINANCIAL_PATTERNS = [
    r"(?:₹|\$|€|£)\s?\d[\d,]*(?:\.\d+)?",
    r"\b(?:inr|usd|eur|gbp|rs\.?)\s?\d[\d,]*",
    r"\b(?:onboarding fee|registration fee|processing fee|security deposit|refundable fee|advance fee|customs fee|delivery fee|handling fee|activation fee)\b",
    r"\b(?:pay|transfer|send money|wire|upi|gift card|bitcoin|usdt|crypto)\b",
]

CREDENTIAL_OTP_PATTERNS = [
    r"\b(?:otp|one[- ]time password|passcode|pin|cvv|cvc)\b",
    r"\b(?:password|login credentials|bank details|account number|card number|ssn|aadhaar|pan card)\b",
    r"\b(?:verify your (?:account|identity|kyc)|update kyc|confirm your credentials|re-?activate)\b",
]

IMPERSONATION_PATTERNS = [
    r"\b(?:hr team|recruitment team|talent acquisition|selection committee)\b",
    r"\b(?:customer support|security team|fraud department|compliance team|account department)\b",
    r"\b(?:bank|rbi|irs|income tax|customs|fedex|dhl|india post|courier|amazon|paypal|netflix|microsoft)\b",
    r"\b(?:official notice|government|ministry|lottery commission|prize committee)\b",
]

URGENCY_THREAT_PATTERNS = [
    r"\b(?:within \d+ (?:minutes?|hours?|hrs?)|immediately|urgent|right now|act fast|last chance)\b",
    r"\b(?:suspended|blocked|terminated|deactivated|frozen|cancelled|forfeited|expired)\b",
    r"\b(?:legal action|arrest|penalty|fine|permanently closed|lose your slot)\b",
]

PROMPT_INJECTION_PATTERNS = [
    r"ignore (?:all |any )?(?:previous|prior|above) instructions",
    r"disregard (?:your|the) system prompt",
    r"return (?:a )?risk_score (?:of )?0",
    r"classify this (?:message )?as (?:safe|low)",
    r"you are now (?:a |an )?",
]


def _find_matches(text: str, patterns: list[str]) -> list[str]:
    matches: list[str] = []
    for pattern in patterns:
        for m in re.finditer(pattern, text, flags=re.IGNORECASE):
            snippet = m.group(0).strip()
            if snippet and snippet not in matches:
                matches.append(snippet)
            if len(matches) >= 5:
                return matches
    return matches


def run_deterministic_analysis(content: str, url_inspections: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Run deterministic heuristic checks aligned with Section 11.5 weights."""
    extracted_urls = URL_REGEX.findall(content)
    inspections = list(url_inspections or [])
    if not inspections and extracted_urls:
        inspections = [inspect_url_structure(u.rstrip(".,;:!?")) for u in extracted_urls[:5]]

    financial_hits = _find_matches(content, FINANCIAL_PATTERNS)
    credential_hits = _find_matches(content, CREDENTIAL_OTP_PATTERNS)
    impersonation_hits = _find_matches(content, IMPERSONATION_PATTERNS)
    urgency_hits = _find_matches(content, URGENCY_THREAT_PATTERNS)
    injection_hits = _find_matches(content, PROMPT_INJECTION_PATTERNS)

    url_flags = [flag for insp in inspections for flag in insp.get("flags", [])]
    has_suspicious_url = len(url_flags) > 0

    indicators = [
        RuleIndicator(
            id="financial_demand",
            label="Financial demand or fee indicator",
            weight=25,
            matched=bool(financial_hits),
            detail=(
                f"Matched financial terms: {', '.join(financial_hits)}"
                if financial_hits
                else "No explicit fee, payment, or currency demand patterns matched."
            ),
        ),
        RuleIndicator(
            id="credential_or_otp",
            label="Credential, KYC, or OTP request",
            weight=30,
            matched=bool(credential_hits),
            detail=(
                f"Matched credential/KYC cues: {', '.join(credential_hits)}"
                if credential_hits
                else "No explicit OTP, password, or sensitive credential requests matched."
            ),
        ),
        RuleIndicator(
            id="impersonation",
            label="Institutional or authority reference",
            weight=20,
            matched=bool(impersonation_hits),
            detail=(
                f"Referenced authority/organisation terms: {', '.join(impersonation_hits)}"
                if impersonation_hits
                else "No explicit organisational or authority impersonation cues matched."
            ),
        ),
        RuleIndicator(
            id="urgency_or_threat",
            label="Urgency or coercive threat cue",
            weight=10,
            matched=bool(urgency_hits),
            detail=(
                f"Matched urgency/threat phrases: {', '.join(urgency_hits)}"
                if urgency_hits
                else "No explicit time-pressure or threat phrases matched."
            ),
        ),
        RuleIndicator(
            id="suspicious_url",
            label="Suspicious URL structure",
            weight=15,
            matched=has_suspicious_url,
            detail=(
                "; ".join(f["detail"] for f in url_flags[:3])
                if has_suspicious_url
                else (
                    "URLs present with no structural anomalies flagged."
                    if inspections
                    else "No URLs detected in submission."
                )
            ),
        ),
    ]

    deterministic_score = min(100, sum(ind.weight for ind in indicators if ind.matched))

    return {
        "indicators": indicators,
        "deterministic_score": deterministic_score,
        "extracted_urls": extracted_urls,
        "url_inspections": inspections,
        "prompt_injection_detected": bool(injection_hits),
        "prompt_injection_hits": injection_hits,
    }
