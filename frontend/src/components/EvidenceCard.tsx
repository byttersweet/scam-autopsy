import { CheckCircle2, FileWarning } from "lucide-react";
import { EvidenceItem, SeverityLevel } from "../types/forensics";

interface EvidenceCardProps {
  item: EvidenceItem;
  index: number;
}

const SEVERITY_BADGE: Record<SeverityLevel, string> = {
  HIGH: "bg-danger/15 border-danger text-danger",
  MEDIUM: "bg-warning/15 border-warning text-warning",
  LOW: "bg-blueaccent/15 border-blueaccent text-blueaccent",
};

export function EvidenceCard({ item, index }: EvidenceCardProps) {
  return (
    <div className="bg-elevated border border-borderline p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <FileWarning className="h-4 w-4 text-cyanaccent shrink-0" />
          <span className="font-mono text-xs uppercase tracking-wider text-muted">
            Evidence #{String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-xs font-medium text-blueaccent border border-borderline bg-surface px-2 py-0.5">
            {item.type}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {item.verified_in_input && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-safe">
              <CheckCircle2 className="h-3 w-3" />
              VERBATIM MATCH
            </span>
          )}
          <span
            className={`px-2 py-0.5 border font-mono text-[11px] font-semibold uppercase ${
              SEVERITY_BADGE[item.severity]
            }`}
          >
            {item.severity}
          </span>
        </div>
      </div>

      <blockquote className="bg-navy border-l-2 border-cyanaccent px-3 py-2 font-mono text-xs sm:text-sm text-ink break-words">
        "{item.phrase}"
      </blockquote>

      <p className="mt-3 text-sm text-muted leading-relaxed">{item.explanation}</p>
    </div>
  );
}
