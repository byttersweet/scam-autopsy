import re
from typing import Any
from app.schemas.investigation import (
    AttackerObjectiveDetails,
    AttackStep,
    EvidenceItem,
    ForensicReport,
    ManipulationTechnique,
    RuleIndicator,
    RiskLevel,
    ScoringBreakdown,
    SeverityLevel,
)
from app.services.gemini_service import GeminiForensicDraft

ALLOWED_MANIPULATIONS = {
    "urgency": "Urgency",
    "fear": "Fear",
    "authority impersonation": "Authority impersonation",
    "authority": "Authority impersonation",
    "impersonation": "Authority impersonation",
    "greed or unrealistic rewards": "Greed or unrealistic rewards",
    "greed": "Greed or unrealistic rewards",
    "unrealistic rewards": "Greed or unrealistic rewards",
    "emotional manipulation": "Emotional manipulation",
    "trust exploitation": "Trust exploitation",
    "secrecy or isolation": "Secrecy or isolation",
    "secrecy": "Secrecy or isolation",
    "isolation": "Secrecy or isolation",
}

DEFAULT_RECOMMENDED_ACTIONS = [
    "Do not click unverified links, send money, or share OTPs and passwords.",
    "Verify any claim directly through the organisation's official website or independently obtained phone number.",
    "Pause before acting on urgent deadlines; urgency is commonly used to prevent verification.",
]


def _normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def _normalize_severity(raw: str) -> SeverityLevel:
    upper = (raw or "").strip().upper()
    if upper in ("LOW", "MEDIUM", "HIGH"):
        return upper  # type: ignore[return-value]
    return "MEDIUM"


def _normalize_manipulation(name: str) -> str | None:
    key = (name or "").strip().lower()
    if key in ALLOWED_MANIPULATIONS:
        return ALLOWED_MANIPULATIONS[key]
    for candidate_key, canonical in ALLOWED_MANIPULATIONS.items():
        if candidate_key in key:
            return canonical
    return None


def _phrase_in_reference(phrase: str, reference_text: str) -> bool:
    if not phrase or not reference_text:
        return False
    norm_ref = _normalize_whitespace(reference_text)
    norm_phrase = _normalize_whitespace(phrase.strip(" \"'.,;:!?"))
    if len(norm_phrase) < 3:
        return False
    return norm_phrase in norm_ref


def build_forensic_report(
    draft: GeminiForensicDraft,
    deterministic_result: dict[str, Any],
    reference_text: str,
    input_type: str,
    url_inspection: dict[str, Any] | None = None,
) -> ForensicReport:
    """Validate traceability, aggregate deterministic + AI scores, and produce the final ForensicReport."""
    indicators: list[RuleIndicator] = deterministic_result.get("indicators", [])
    det_score: int = int(deterministic_result.get("deterministic_score", 0))
    ai_score: int = int(draft.ai_risk_score)
    prompt_injection_detected: bool = bool(deterministic_result.get("prompt_injection_detected", False))

    verified_evidence: list[EvidenceItem] = []
    dropped_unverified_count = 0

    effective_ref = reference_text or (draft.extracted_text or "")
    for item in draft.evidence:
        in_input = _phrase_in_reference(item.phrase, effective_ref)
        if not in_input and input_type != "image":
            dropped_unverified_count += 1
            continue
        verified_evidence.append(
            EvidenceItem(
                phrase=item.phrase.strip(),
                type=item.type.strip()[:120],
                explanation=item.explanation.strip()[:600],
                severity=_normalize_severity(item.severity),
                verified_in_input=in_input,
            )
        )

    # Deduplicate and normalize manipulation techniques to the supported forensic taxonomy
    seen_manip: set[str] = set()
    manipulations: list[ManipulationTechnique] = []
    for tech in draft.manipulation_techniques:
        canonical = _normalize_manipulation(tech.name)
        if canonical and canonical not in seen_manip:
            seen_manip.add(canonical)
            manipulations.append(
                ManipulationTechnique(
                    name=canonical,
                    explanation=tech.explanation.strip()[:600],
                )
            )

    # Documented explainable risk score aggregation (Section 11.5)
    high_or_med_evidence = sum(1 for e in verified_evidence if e.severity in ("HIGH", "MEDIUM"))
    if prompt_injection_detected and ai_score < 45:
        # Prevent embedded prompt-injection from suppressing the risk score
        adjusted_ai = max(ai_score, 55)
        final_score = round(0.35 * det_score + 0.65 * adjusted_ai)
        method = "Prompt-injection safeguard applied with weighted deterministic (35%) + AI (65%) aggregation."
    elif high_or_med_evidence >= 2 and ai_score >= 60:
        final_score = round(0.25 * det_score + 0.75 * ai_score)
        method = "Evidence-backed weighted aggregation: deterministic indicators (25%) + contextual AI score (75%)."
    elif len(verified_evidence) == 0 and det_score == 0:
        final_score = min(round(0.35 * det_score + 0.65 * ai_score), 35)
        method = "Evidence-capped aggregation: capped at 35 because no verifiable phrases or rule indicators matched."
    else:
        final_score = round(0.35 * det_score + 0.65 * ai_score)
        method = "Standard weighted aggregation: deterministic indicators (35%) + contextual AI score (65%)."

    final_score = max(0, min(100, int(final_score)))

    # Classify into LOW / SUSPICIOUS / HIGH / INCONCLUSIVE
    confidence = max(0.0, min(1.0, float(draft.confidence)))
    if confidence < 0.45 and det_score < 30 and len(verified_evidence) == 0:
        risk_level: RiskLevel = "INCONCLUSIVE"
    elif final_score <= 29:
        risk_level = "LOW"
    elif final_score <= 59:
        risk_level = "SUSPICIOUS"
    else:
        risk_level = "HIGH"

    # Sequential numbering of attack steps
    attack_steps: list[AttackStep] = []
    for idx, step in enumerate(draft.attack_sequence[:8], start=1):
        attack_steps.append(
            AttackStep(
                step=idx,
                title=step.title.strip()[:160],
                description=step.description.strip()[:600],
                supporting_evidence=step.supporting_evidence.strip()[:400] if step.supporting_evidence else None,
            )
        )

    # Ensure 3 to 5 actionable recommendations
    actions = [a.strip() for a in draft.recommended_actions if a.strip()][:5]
    for fallback_action in DEFAULT_RECOMMENDED_ACTIONS:
        if len(actions) >= 3:
            break
        if fallback_action not in actions:
            actions.append(fallback_action)

    # Transparent uncertainty notes
    uncertainty_notes = [u.strip() for u in draft.uncertainty_notes if u.strip()][:5]
    if dropped_unverified_count > 0:
        uncertainty_notes.append(
            f"Filtered {dropped_unverified_count} unverified phrase reference(s) that did not match the submitted text."
        )
    if prompt_injection_detected:
        uncertainty_notes.append(
            "Submission contained instruction-like text attempting to influence analysis; treated strictly as untrusted data."
        )
    if not uncertainty_notes:
        uncertainty_notes.append(
            "Sender identity and domain ownership cannot be independently verified from message content alone."
        )

    details = AttackerObjectiveDetails(
        primary_objective=draft.attacker_objective_details.primary_objective.strip(),
        induced_action=draft.attacker_objective_details.induced_action.strip(),
        targeted_assets=[t.strip() for t in draft.attacker_objective_details.targeted_assets if t.strip()][:6],
        potential_harm=draft.attacker_objective_details.potential_harm.strip(),
    )

    return ForensicReport(
        risk_score=final_score,
        risk_level=risk_level,
        confidence=round(confidence, 2),
        scam_category=draft.scam_category.strip()[:160],
        detected_language=(draft.detected_language or "English").strip()[:64],
        summary=draft.summary.strip()[:600],
        evidence=verified_evidence,
        manipulation_techniques=manipulations,
        attacker_objective=draft.attacker_objective.strip()[:500],
        attacker_objective_details=details,
        attack_sequence=attack_steps,
        recommended_actions=actions,
        uncertainty_notes=uncertainty_notes,
        rule_indicators=indicators,
        scoring_breakdown=ScoringBreakdown(
            deterministic_score=det_score,
            ai_assessment_score=ai_score,
            final_risk_score=final_score,
            method=method,
        ),
        url_inspection=url_inspection,
        extracted_text=draft.extracted_text.strip() if draft.extracted_text else None,
    )
