import { RiskLevel, ScoringBreakdown } from "../types/forensics";

interface RiskScoreProps {
  score: number;
  level: RiskLevel;
  confidence: number;
  breakdown: ScoringBreakdown;
}

export function RiskScore({ score, level, confidence, breakdown }: RiskScoreProps) {
  const barColor =
    level === "HIGH"
      ? "bg-danger"
      : level === "SUSPICIOUS"
      ? "bg-warning"
      : level === "LOW"
      ? "bg-safe"
      : "bg-blueaccent";

  const scoreColor =
    level === "HIGH"
      ? "text-danger"
      : level === "SUSPICIOUS"
      ? "text-warning"
      : level === "LOW"
      ? "text-safe"
      : "text-blueaccent";

  return (
    <div className="bg-elevated border border-borderline p-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs uppercase tracking-wider text-muted">
            Composite Risk Score
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`font-mono text-4xl font-bold ${scoreColor}`}>
              {score}
            </span>
            <span className="font-mono text-sm text-muted">/ 100</span>
          </div>
        </div>

        <div className="text-right">
          <div className="font-mono text-xs uppercase tracking-wider text-muted">
            Model Confidence
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-ink">
            {Math.round(confidence * 100)}%
          </div>
        </div>
      </div>

      <div className="mt-3 h-2.5 w-full bg-navy border border-borderline">
        <div
          className={`h-full ${barColor}`}
          style={{ width: `${Math.max(2, Math.min(100, score))}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-muted">
        <span>Rules: {breakdown.deterministic_score}/100</span>
        <span>AI Context: {breakdown.ai_assessment_score}/100</span>
      </div>
      <p className="mt-2 text-xs text-muted leading-relaxed">
        {breakdown.method} Risk score is a triage indicator, not a verified probability of fraud.
      </p>
    </div>
  );
}
