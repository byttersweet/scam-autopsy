import { InvestigationResponse } from "../types/forensics";

export const OFFLINE_DEMO_FALLBACK: InvestigationResponse = {
  success: true,
  investigation_id: "demo-fallback-internship-001",
  created_at: "2026-12-06T00:00:00Z",
  input_type: "email",
  input_preview: "Official Selection Letter - Summer Software Engineering Internship 2026...",
  is_demo_fallback: true,
  result: {
    risk_score: 88,
    risk_level: "HIGH",
    confidence: 0.94,
    scam_category: "Recruitment Advance Fee",
    detected_language: "English",
    summary:
      "Cached Demonstration Report (Offline Fallback): Submission exhibits strong advance-fee recruitment fraud indicators including a refundable fee demand, extreme urgency, and an unverified lookalike domain.",
    evidence: [
      {
        phrase: "pay a refundable onboarding and verification deposit of ₹2,500 via UPI within 30 minutes",
        type: "Financial Demand & Urgency",
        explanation:
          "Legitimate employers do not require candidates to pay upfront onboarding or verification deposits via UPI.",
        severity: "HIGH",
        verified_in_input: true,
      },
      {
        phrase: "http://apexglobal-careers-verify.xyz/confirm?token=94821",
        type: "Suspicious URL Structure",
        explanation:
          "Uses unencrypted HTTP, a high-abuse .xyz TLD, and a hyphenated verification hostname.",
        severity: "HIGH",
        verified_in_input: true,
      },
      {
        phrase: "Do not share this offer code with anyone outside HR",
        type: "Isolation / Secrecy Cue",
        explanation:
          "Discourages the recipient from consulting peers, mentors, or family who might spot the scam.",
        severity: "MEDIUM",
        verified_in_input: true,
      },
    ],
    manipulation_techniques: [
      {
        name: "Greed or unrealistic rewards",
        explanation: "Offers a high-paying remote internship immediately without verifiable interviews.",
      },
      {
        name: "Authority impersonation",
        explanation: "Uses formal HR/committee language to mimic corporate onboarding.",
      },
      {
        name: "Urgency",
        explanation: "Imposes a 30-minute payment deadline under threat of losing the offer.",
      },
      {
        name: "Secrecy or isolation",
        explanation: "Instructs the victim not to discuss the offer code with others.",
      },
    ],
    attacker_objective:
      "Extract an upfront ₹2,500 payment and potentially harvest personal details via the unverified link.",
    attacker_objective_details: {
      primary_objective: "Advance-fee financial theft disguised as a refundable internship deposit.",
      induced_action: "Send ₹2,500 via UPI and open the unverified confirmation link.",
      targeted_assets: ["Money (₹2,500 UPI transfer)", "Personal contact and identity information"],
      potential_harm:
        "Direct financial loss with no real internship, plus potential follow-up phishing or identity misuse.",
    },
    attack_sequence: [
      {
        step: 1,
        title: "Establish credibility through corporate framing",
        description: "Claims a Talent Acquisition Committee reviewed the recipient's profile.",
        supporting_evidence: "our Talent Acquisition Committee at ApexGlobal Tech Solutions has selected you",
      },
      {
        step: 2,
        title: "Present an attractive incentive",
        description: "Promises a paid remote internship with a ₹35,000/month stipend to lower skepticism.",
        supporting_evidence: "Stipend: ₹35,000/month",
      },
      {
        step: 3,
        title: "Introduce a refundable fee requirement",
        description: "Frames an upfront ₹2,500 UPI payment as a temporary refundable deposit.",
        supporting_evidence: "refundable onboarding and verification deposit of ₹2,500 via UPI",
      },
      {
        step: 4,
        title: "Apply time pressure and isolation",
        description: "Threatens cancellation within 30 minutes and discourages sharing with others.",
        supporting_evidence: "within 30 minutes ... Do not share this offer code",
      },
      {
        step: 5,
        title: "Direct victim to unverified payment/link",
        description: "Routes the candidate to an unencrypted .xyz domain to complete payment.",
        supporting_evidence: "http://apexglobal-careers-verify.xyz/confirm?token=94821",
      },
    ],
    recommended_actions: [
      "Do not pay the ₹2,500 deposit or any upfront onboarding fee.",
      "Do not open the apexglobal-careers-verify.xyz link or submit personal documents.",
      "Independently verify any company through its official corporate website and verified HR email domain.",
      "Report the message to your university placement cell or cybercrime helpline if targeted.",
    ],
    uncertainty_notes: [
      "This is a clearly labelled cached offline demonstration report shown because the live AI service is unavailable.",
      "Sender identity and domain ownership cannot be independently verified by static analysis alone.",
    ],
    rule_indicators: [
      {
        id: "financial_demand",
        label: "Financial demand or fee indicator",
        weight: 25,
        matched: true,
        detail: "Matched financial terms: ₹35,000, onboarding, ₹2,500, UPI",
      },
      {
        id: "credential_or_otp",
        label: "Credential, KYC, or OTP request",
        weight: 30,
        matched: false,
        detail: "No explicit OTP, password, or sensitive credential requests matched.",
      },
      {
        id: "impersonation",
        label: "Institutional or authority reference",
        weight: 20,
        matched: true,
        detail: "Referenced authority/organisation terms: Talent Acquisition Committee",
      },
      {
        id: "urgency_or_threat",
        label: "Urgency or coercive threat cue",
        weight: 10,
        matched: true,
        detail: "Matched urgency/threat phrases: within 30 minutes, immediate cancellation",
      },
      {
        id: "suspicious_url",
        label: "Suspicious URL structure",
        weight: 15,
        matched: true,
        detail: "Uses 'http' instead of encrypted 'https' transport; Uses '.xyz' top-level domain",
      },
    ],
    scoring_breakdown: {
      deterministic_score: 70,
      ai_assessment_score: 94,
      final_risk_score: 88,
      method: "Cached demonstration fallback (not a live AI run).",
    },
  },
};
