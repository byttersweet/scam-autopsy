import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileSearch,
  Globe,
  Info,
  ShieldAlert,
  Target,
} from "lucide-react";
import { InvestigationResponse } from "../types/forensics";
import { getInvestigationById } from "../utils/history";
import {
  downloadForensicPdf,
  formatFindingsForClipboard,
} from "../utils/pdfExport";
import { RiskBadge } from "../components/RiskBadge";
import { RiskScore } from "../components/RiskScore";
import { EvidenceCard } from "../components/EvidenceCard";
import { ManipulationCard } from "../components/ManipulationCard";
import { AnatomyMap } from "../components/AnatomyMap";
import { ActionCard } from "../components/ActionCard";

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateInvestigation = (
    location.state as { investigation?: InvestigationResponse } | null
  )?.investigation;

  const investigation: InvestigationResponse | null =
    stateInvestigation || (id ? getInvestigationById(id) : null);

  const [copied, setCopied] = useState(false);

  if (!investigation) {
    return (
      <div className="max-w-2xl mx-auto bg-surface border border-borderline p-6 space-y-4">
        <div className="flex items-center gap-2 text-warning font-mono text-xs uppercase">
          <AlertCircle className="h-4 w-4" />
          <span>Investigation Report Not Found</span>
        </div>
        <h2 className="font-heading text-xl font-bold text-ink">
          No Investigation Data Available
        </h2>
        <p className="text-sm text-muted">
          This investigation may have been cleared from your browser history or opened directly without submitting content.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to="/investigate"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyanaccent text-navy font-heading text-sm font-bold"
          >
            <FileSearch className="h-4 w-4" />
            <span>Start New Investigation</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-elevated border border-borderline text-ink font-heading text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const r = investigation.result;

  const handleCopyFindings = async () => {
    try {
      await navigator.clipboard.writeText(formatFindingsForClipboard(investigation));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Offline Fallback Banner if applicable */}
      {investigation.is_demo_fallback && (
        <div className="bg-warning/15 border border-warning p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-warning">
              Cached Offline Demonstration Report
            </div>
            <p className="text-xs sm:text-sm text-ink mt-1">
              This report is a pre-generated demonstration sample displayed because the live AI service was unavailable. It is not a newly analysed submission.
            </p>
          </div>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="bg-surface border border-borderline p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
            <span>CASE ID: {investigation.investigation_id}</span>
            <span>|</span>
            <span>INPUT: {investigation.input_type.toUpperCase()}</span>
            <span>|</span>
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3 w-3 text-blueaccent" />
              {r.detected_language}
            </span>
          </div>
          <div className="mt-1 text-xs text-muted truncate max-w-2xl">
            Preview: {investigation.input_preview}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyFindings()}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-elevated border border-borderline text-xs font-heading font-semibold text-ink hover:border-cyanaccent transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-safe" />
                <span className="text-safe">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-cyanaccent" />
                <span>Copy Findings</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadForensicPdf(investigation)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-elevated border border-borderline text-xs font-heading font-semibold text-ink hover:border-cyanaccent transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-blueaccent" />
            <span>Download PDF</span>
          </button>

          <Link
            to="/investigate"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-cyanaccent text-navy text-xs font-heading font-bold hover:bg-blueaccent transition-colors"
          >
            <FileSearch className="h-3.5 w-3.5" />
            <span>Analyse Another Message</span>
          </Link>
        </div>
      </div>

      {/* Section A: Risk Assessment */}
      <section className="bg-surface border border-borderline p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <RiskBadge level={r.risk_level} size="lg" />
              <span className="px-3 py-1 bg-elevated border border-borderline font-mono text-xs text-blueaccent">
                {r.scam_category}
              </span>
            </div>

            <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
              Forensic Risk Assessment
            </h2>

            <p className="text-sm sm:text-base text-ink leading-relaxed">
              {r.summary}
            </p>

            {r.risk_level === "INCONCLUSIVE" && (
              <div className="bg-blueaccent/10 border border-blueaccent p-3 text-xs sm:text-sm text-ink">
                Available evidence in the submitted content is insufficient for a reliable risk determination. Verify independently before taking action.
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <RiskScore
              score={r.risk_score}
              level={r.risk_level}
              confidence={r.confidence}
              breakdown={r.scoring_breakdown}
            />
          </div>
        </div>
      </section>

      {/* Optional Extracted Text from Screenshot */}
      {r.extracted_text && (
        <section className="bg-surface border border-borderline p-5">
          <h3 className="font-heading text-sm font-bold text-ink uppercase tracking-wider mb-2">
            Extracted Screenshot Text
          </h3>
          <pre className="bg-navy border border-borderline p-3.5 font-mono text-xs text-muted whitespace-pre-wrap break-words">
            {r.extracted_text}
          </pre>
        </section>
      )}

      {/* Optional URL Structural Inspection */}
      {r.url_inspection && (
        <section className="bg-surface border border-borderline p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-base font-bold text-ink">
              Static URL Structural Inspection
            </h3>
            <span className="font-mono text-xs text-muted">
              Scheme: {r.url_inspection.scheme?.toUpperCase()} | Host:{" "}
              {r.url_inspection.hostname}
            </span>
          </div>
          {r.url_inspection.flags.length === 0 ? (
            <p className="text-sm text-muted">
              No structural URL anomalies detected in static syntax checks.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {r.url_inspection.flags.map((flag, idx) => (
                <div
                  key={`${flag.code}-${idx}`}
                  className="bg-elevated border border-borderline p-3"
                >
                  <div className="flex items-center justify-between font-mono text-xs mb-1">
                    <span className="text-cyanaccent">{flag.code}</span>
                    <span
                      className={
                        flag.severity === "HIGH" ? "text-danger" : "text-warning"
                      }
                    >
                      {flag.severity}
                    </span>
                  </div>
                  <p className="text-xs text-muted">{flag.detail}</p>
                </div>
              ))}
            </div>
          )}
          <p className="font-mono text-[11px] text-muted">
            {r.url_inspection.note}
          </p>
        </section>
      )}

      {/* Section B & C: Evidence Extraction + Manipulation Detector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-surface border border-borderline p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderline">
            <div>
              <h3 className="font-heading text-base font-bold text-ink">
                Suspicious Evidence Extracted
              </h3>
              <p className="text-xs text-muted">
                Verbatim indicators traced back to the submitted content
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 bg-elevated border border-borderline text-ink">
              {r.evidence.length} ITEMS
            </span>
          </div>

          {r.evidence.length === 0 ? (
            <div className="bg-elevated border border-borderline p-4 text-sm text-muted">
              No verbatim suspicious phrases were verified in this submission.
            </div>
          ) : (
            <div className="space-y-3">
              {r.evidence.map((item, idx) => (
                <EvidenceCard key={`${item.phrase}-${idx}`} item={item} index={idx} />
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-surface border border-borderline p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderline">
            <div>
              <h3 className="font-heading text-base font-bold text-ink">
                Manipulation Detector
              </h3>
              <p className="text-xs text-muted">
                Psychological tactics identified in the message
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 bg-elevated border border-borderline text-warning">
              {r.manipulation_techniques.length} DETECTED
            </span>
          </div>

          {r.manipulation_techniques.length === 0 ? (
            <div className="bg-elevated border border-borderline p-4 text-sm text-muted">
              No specific psychological manipulation tactics were substantiated by the analysis.
            </div>
          ) : (
            <div className="space-y-3">
              {r.manipulation_techniques.map((tech) => (
                <ManipulationCard key={tech.name} technique={tech} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Section D: Signature Feature — Scam Anatomy Map */}
      <section>
        <AnatomyMap steps={r.attack_sequence} />
      </section>

      {/* Section E & F: Attacker Objective + Protective Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-surface border border-borderline p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-borderline">
            <Target className="h-5 w-5 text-danger" />
            <div>
              <h3 className="font-heading text-base font-bold text-ink">
                Attacker&apos;s Likely Objective
              </h3>
              <p className="text-xs text-muted">
                Inferred goal and targeted assets
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="bg-elevated border border-borderline p-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Primary Objective
              </div>
              <p className="mt-1 text-sm text-ink">
                {r.attacker_objective_details.primary_objective}
              </p>
            </div>

            <div className="bg-elevated border border-borderline p-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Action Sender Tries To Induce
              </div>
              <p className="mt-1 text-sm text-ink">
                {r.attacker_objective_details.induced_action}
              </p>
            </div>

            <div className="bg-elevated border border-borderline p-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Targeted Information or Assets
              </div>
              {r.attacker_objective_details.targeted_assets.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {r.attacker_objective_details.targeted_assets.map((asset) => (
                    <span
                      key={asset}
                      className="px-2.5 py-1 bg-navy border border-borderline font-mono text-xs text-danger"
                    >
                      {asset}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm text-muted">
                  None specifically targeted.
                </p>
              )}
            </div>

            <div className="bg-elevated border border-borderline p-3.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                Potential Harm
              </div>
              <p className="mt-1 text-sm text-ink">
                {r.attacker_objective_details.potential_harm}
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-surface border border-borderline p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-borderline">
            <ShieldAlert className="h-5 w-5 text-safe" />
            <div>
              <h3 className="font-heading text-base font-bold text-ink">
                Recommended Protective Actions
              </h3>
              <p className="text-xs text-muted">
                Actionable steps to verify claims and prevent harm
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {r.recommended_actions.map((action, idx) => (
              <ActionCard key={`${idx}-${action}`} index={idx} action={action} />
            ))}
          </div>
        </section>
      </div>

      {/* Deterministic Heuristic Indicators & Uncertainty Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-surface border border-borderline p-5">
          <h3 className="font-heading text-sm font-bold text-ink uppercase tracking-wider mb-3">
            Deterministic Heuristic Signals
          </h3>
          {r.rule_indicators.length === 0 ? (
            <p className="text-xs text-muted">
              No deterministic rule breakdown attached to this report.
            </p>
          ) : (
            <div className="space-y-2">
              {r.rule_indicators.map((ind) => (
                <div
                  key={ind.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-navy border border-borderline px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold px-1.5 py-0.5 border ${
                          ind.matched
                            ? "border-warning text-warning bg-warning/10"
                            : "border-borderline text-muted bg-elevated"
                        }`}
                      >
                        {ind.matched ? `MATCH +${ind.weight}` : "CLEAR"}
                      </span>
                      <span className="text-xs font-semibold text-ink">
                        {ind.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted break-words">
                      {ind.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-surface border border-borderline p-5">
          <div className="flex items-center gap-2 mb-3">
            <Info className="h-4 w-4 text-blueaccent" />
            <h3 className="font-heading text-sm font-bold text-ink uppercase tracking-wider">
              Uncertainty &amp; Limitations
            </h3>
          </div>
          <ul className="space-y-2">
            {r.uncertainty_notes.map((note, idx) => (
              <li
                key={idx}
                className="bg-navy border border-borderline p-3 text-xs text-muted leading-relaxed"
              >
                {note}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Bottom Return Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-surface border border-borderline text-sm font-heading font-semibold text-ink hover:border-cyanaccent transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </Link>

        <Link
          to="/investigate"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyanaccent text-navy text-sm font-heading font-bold hover:bg-blueaccent transition-colors"
        >
          <FileSearch className="h-4 w-4" />
          <span>Analyse Another Message</span>
        </Link>
      </div>
    </div>
  );
}
