import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const PIPELINE_PHASES = [
  "Preparing digital evidence",
  "Analysing suspicious indicators",
  "Identifying manipulation techniques",
  "Reconstructing the attack sequence",
  "Preparing forensic report",
];

export function LoadingOverlay() {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPhaseIndex((prev) => (prev < PIPELINE_PHASES.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="bg-surface border border-cyanaccent p-6 sm:p-8" role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <Loader2 className="h-6 w-6 text-cyanaccent animate-spin shrink-0" />
        <div>
          <h3 className="font-heading text-lg font-bold text-ink">
            Performing Forensic Autopsy
          </h3>
          <p className="text-xs font-mono uppercase tracking-wider text-cyanaccent mt-0.5">
            Active Phase: {PIPELINE_PHASES[phaseIndex]}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        {PIPELINE_PHASES.map((phase, idx) => {
          const isCurrent = idx === phaseIndex;
          const isPrior = idx < phaseIndex;
          return (
            <div
              key={phase}
              className={`flex items-center justify-between px-3.5 py-2.5 border font-mono text-xs ${
                isCurrent
                  ? "bg-elevated border-cyanaccent text-ink"
                  : isPrior
                  ? "bg-navy border-borderline text-muted"
                  : "bg-navy/50 border-borderline text-muted/60"
              }`}
            >
              <span>
                {String(idx + 1).padStart(2, "0")}. {phase}
              </span>
              <span className={isCurrent ? "text-cyanaccent" : "text-muted"}>
                {isCurrent ? "IN PROGRESS" : isPrior ? "QUEUED STEP" : "PENDING"}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-muted">
        Awaiting structured validation from the backend forensic engine. Do not close this tab.
      </p>
    </div>
  );
}
