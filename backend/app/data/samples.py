from app.schemas.investigation import SampleCase

SAMPLE_CASES: list[SampleCase] = [
    SampleCase(
        id="sample-internship-fee",
        title="Fake Internship Offer",
        scam_category="Recruitment Advance Fee",
        short_description="Promises immediate selection for a prestigious tech internship while demanding a refundable onboarding fee within 30 minutes.",
        input_type="email",
        content=(
            "Subject: Official Selection Letter - Summer Software Engineering Internship 2026\n\n"
            "Congratulations! After reviewing your academic profile, our Talent Acquisition Committee at "
            "ApexGlobal Tech Solutions has selected you for a paid remote Software Engineering Internship "
            "(Stipend: ₹35,000/month).\n\n"
            "To confirm your slot and receive your offer kit, you must pay a refundable onboarding and "
            "verification deposit of ₹2,500 via UPI within 30 minutes. Failure to complete payment before "
            "the deadline will result in immediate cancellation of your internship offer and reassignment "
            "to the waitlist.\n\n"
            "Complete onboarding at: http://apexglobal-careers-verify.xyz/confirm?token=94821\n"
            "Do not share this offer code with anyone outside HR."
        ),
    ),
    SampleCase(
        id="sample-bank-suspension",
        title="Fake Bank Account Suspension",
        scam_category="Credential Phishing",
        short_description="Claims an account has been temporarily restricted and pressures the user to verify KYC and OTP via a lookalike link.",
        input_type="text",
        content=(
            "URGENT ALERT from HDFC-Security Desk: Your bank account ending in XX4829 has been flagged "
            "for unusual activity and will be permanently blocked in 2 hours unless KYC verification is "
            "completed immediately. Update your PAN, debit card PIN, and incoming OTP now at "
            "http://hdfc-kyc-update-alert.top/verify-login to restore access."
        ),
    ),
    SampleCase(
        id="sample-parcel-delivery",
        title="Fake Parcel Delivery Fee",
        scam_category="Delivery Advance Fee / Phishing",
        short_description="Alleges a held courier shipment requiring a small redelivery fee and card details through a shortened URL.",
        input_type="text",
        content=(
            "IndiaPost Courier Notice: Your international parcel #IN8849201 is held at our Mumbai hub "
            "due to an incomplete address and unpaid customs handling fee of ₹49. Your package will be "
            "returned to sender tonight unless you confirm your address and pay the fee at "
            "https://bit.ly/indiapost-redelivery-49 immediately."
        ),
    ),
    SampleCase(
        id="sample-lottery-prize",
        title="Lottery or Prize Advance-Fee Scam",
        scam_category="Advance-Fee Prize Fraud",
        short_description="Announces an unexpected international cash prize and asks for processing charges and confidential personal details.",
        input_type="email",
        content=(
            "OFFICIAL NOTIFICATION: International Digital Sweepstakes Award\n\n"
            "Your email address was randomly selected as the grand prize winner of $250,000 USD in the "
            "2026 Global Mobile Promotion! To claim your funds, keep this award strictly confidential for "
            "security compliance and reply immediately with your full name, bank account number, and a "
            "transfer receipt for the $120 international clearance fee within 24 hours."
        ),
    ),
]


DEMO_FALLBACK_REPORT = {
    "success": True,
    "investigation_id": "demo-fallback-internship-001",
    "created_at": "2026-12-06T00:00:00Z",
    "input_type": "email",
    "input_preview": "Official Selection Letter - Summer Software Engineering Internship 2026...",
    "is_demo_fallback": True,
    "result": {
        "risk_score": 88,
        "risk_level": "HIGH",
        "confidence": 0.94,
        "scam_category": "Recruitment Advance Fee",
        "detected_language": "English",
        "summary": "Cached Demonstration Report (Offline Fallback): Submission exhibits strong advance-fee recruitment fraud indicators including a refundable fee demand, extreme urgency, and an unverified lookalike domain.",
        "evidence": [
            {
                "phrase": "pay a refundable onboarding and verification deposit of ₹2,500 via UPI within 30 minutes",
                "type": "Financial Demand & Urgency",
                "explanation": "Legitimate employers do not require candidates to pay upfront onboarding or verification deposits via UPI.",
                "severity": "HIGH",
                "verified_in_input": True,
            },
            {
                "phrase": "http://apexglobal-careers-verify.xyz/confirm?token=94821",
                "type": "Suspicious URL Structure",
                "explanation": "Uses unencrypted HTTP, a high-abuse .xyz TLD, and a hyphenated verification hostname.",
                "severity": "HIGH",
                "verified_in_input": True,
            },
            {
                "phrase": "Do not share this offer code with anyone outside HR",
                "type": "Isolation / Secrecy Cue",
                "explanation": "Discourages the recipient from consulting peers, mentors, or family who might spot the scam.",
                "severity": "MEDIUM",
                "verified_in_input": True,
            },
        ],
        "manipulation_techniques": [
            {
                "name": "Greed or unrealistic rewards",
                "explanation": "Offers a high-paying remote internship immediately without verifiable interviews.",
            },
            {
                "name": "Authority impersonation",
                "explanation": "Uses formal HR/committee language to mimic corporate onboarding.",
            },
            {
                "name": "Urgency",
                "explanation": "Imposes a 30-minute payment deadline under threat of losing the offer.",
            },
            {
                "name": "Secrecy or isolation",
                "explanation": "Instructs the victim not to discuss the offer code with others.",
            },
        ],
        "attacker_objective": "Extract an upfront ₹2,500 payment and potentially harvest personal details via the unverified link.",
        "attacker_objective_details": {
            "primary_objective": "Advance-fee financial theft disguised as a refundable internship deposit.",
            "induced_action": "Send ₹2,500 via UPI and open the unverified confirmation link.",
            "targeted_assets": ["Money (₹2,500 UPI transfer)", "Personal contact and identity information"],
            "potential_harm": "Direct financial loss with no real internship, plus potential follow-up phishing or identity misuse.",
        },
        "attack_sequence": [
            {
                "step": 1,
                "title": "Establish credibility through corporate framing",
                "description": "Claims a Talent Acquisition Committee reviewed the recipient's profile.",
                "supporting_evidence": "our Talent Acquisition Committee at ApexGlobal Tech Solutions has selected you",
            },
            {
                "step": 2,
                "title": "Present an attractive incentive",
                "description": "Promises a paid remote internship with a ₹35,000/month stipend to lower skepticism.",
                "supporting_evidence": "Stipend: ₹35,000/month",
            },
            {
                "step": 3,
                "title": "Introduce a refundable fee requirement",
                "description": "Frames an upfront ₹2,500 UPI payment as a temporary refundable deposit.",
                "supporting_evidence": "refundable onboarding and verification deposit of ₹2,500 via UPI",
            },
            {
                "step": 4,
                "title": "Apply time pressure and isolation",
                "description": "Threatens cancellation within 30 minutes and discourages sharing with others.",
                "supporting_evidence": "within 30 minutes ... Do not share this offer code",
            },
            {
                "step": 5,
                "title": "Direct victim to unverified payment/link",
                "description": "Routes the candidate to an unencrypted .xyz domain to complete payment.",
                "supporting_evidence": "http://apexglobal-careers-verify.xyz/confirm?token=94821",
            },
        ],
        "recommended_actions": [
            "Do not pay the ₹2,500 deposit or any upfront onboarding fee.",
            "Do not open the apexglobal-careers-verify.xyz link or submit personal documents.",
            "Independently verify any company through its official corporate website and verified HR email domain.",
            "Report the message to your university placement cell or cybercrime helpline if targeted.",
        ],
        "uncertainty_notes": [
            "This is a clearly labelled cached offline demonstration report shown because the live AI service is unavailable.",
            "Sender identity and domain ownership cannot be independently verified by static analysis alone.",
        ],
        "rule_indicators": [],
        "scoring_breakdown": {
            "deterministic_score": 85,
            "ai_assessment_score": 90,
            "final_risk_score": 88,
            "method": "Cached demonstration fallback (not a live AI run).",
        },
    },
}
