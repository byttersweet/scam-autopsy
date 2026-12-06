export type RiskLevel = "LOW" | "SUSPICIOUS" | "HIGH" | "INCONCLUSIVE";
export type SeverityLevel = "LOW" | "MEDIUM" | "HIGH";
export type InputType = "text" | "email" | "url" | "image";

export interface EvidenceItem {
  phrase: string;
  type: string;
  explanation: string;
  severity: SeverityLevel;
  verified_in_input: boolean;
}

export interface ManipulationTechnique {
  name: string;
  explanation: string;
}

export interface AttackStep {
  step: number;
  title: string;
  description: string;
  supporting_evidence?: string | null;
}

export interface AttackerObjectiveDetails {
  primary_objective: string;
  induced_action: string;
  targeted_assets: string[];
  potential_harm: string;
}

export interface RuleIndicator {
  id: string;
  label: string;
  weight: number;
  matched: boolean;
  detail: string;
}

export interface ScoringBreakdown {
  deterministic_score: number;
  ai_assessment_score: number;
  final_risk_score: number;
  method: string;
}

export interface UrlFlag {
  code: string;
  severity: string;
  detail: string;
}

export interface UrlInspection {
  url: string;
  scheme: string;
  hostname: string;
  subdomain_count: number;
  is_https: boolean;
  is_ip_host: boolean;
  is_shortener: boolean;
  path?: string;
  query_param_keys?: string[];
  suspicious_score: number;
  flags: UrlFlag[];
  note?: string;
}

export interface ForensicReport {
  risk_score: number;
  risk_level: RiskLevel;
  confidence: number;
  scam_category: string;
  detected_language: string;
  summary: string;
  evidence: EvidenceItem[];
  manipulation_techniques: ManipulationTechnique[];
  attacker_objective: string;
  attacker_objective_details: AttackerObjectiveDetails;
  attack_sequence: AttackStep[];
  recommended_actions: string[];
  uncertainty_notes: string[];
  rule_indicators: RuleIndicator[];
  scoring_breakdown: ScoringBreakdown;
  url_inspection?: UrlInspection | null;
  extracted_text?: string | null;
}

export interface InvestigationResponse {
  success: true;
  investigation_id: string;
  created_at: string;
  input_type: InputType;
  input_preview: string;
  is_demo_fallback: boolean;
  result: ForensicReport;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  retryable: boolean;
}

export interface SampleCase {
  id: string;
  title: string;
  scam_category: string;
  short_description: string;
  input_type: "text" | "email";
  content: string;
}

export interface HealthStatus {
  status: "ok" | "degraded";
  service: string;
  version: string;
  gemini_configured: boolean;
  gemini_model: string;
  config_issues: string[];
}
