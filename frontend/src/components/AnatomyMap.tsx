import { AlertCircle, GitCommitHorizontal } from "lucide-react";
import { AttackStep } from "../types/forensics";

interface AnatomyMapProps {
  steps: AttackStep[];
}

export function AnatomyMap({ steps }: AnatomyMapProps) {
  if (!steps.length) {
    return (
      <div className="bg-elevated border border-borderline p-5 text-sm text-muted">
        No multi-stage attack sequence could be reconstructed from the submitted content.
      </div>
    );
  }

  return (
    <div className="bg-surface border border-borderline p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-borderline">
        <div className="flex items-center gap-2.5">
          <GitCommitHorizontal className="h-5 w-5 text-cyanaccent" />
          <div>
            <h3 className="font-heading text-base font-bold text-ink">
              Scam Anatomy Map
            </h3>
            <p className="text-xs text-muted">
              Dynamically reconstructed potential attack sequence
            </p>
          </div>
        </div>
        <span className="font-mono text-xs px-2.5 py-1 bg-elevated border border-borderline text-cyanaccent">
          {steps.length} STAGES MAPPED
        </span>
      </div>

      <div className="relative space-y-4">
        {steps.map((stage, index) => {
          const isLast = index === steps.length - 1;
          return (
            <div key={stage.step} className="relative flex gap-4">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-navy border border-cyanaccent font-mono text-xs font-bold text-cyanaccent">
                  {String(stage.step).padStart(2, "0")}
                </div>
                {!isLast && <div className="w-px flex-1 bg-borderline my-1" />}
              </div>

              <div className={`flex-1 bg-elevated border border-borderline p-4 ${isLast ? "" : "mb-1"}`}>
                <h4 className="font-heading text-sm font-bold text-ink">
                  {stage.title}
                </h4>
                <p className="mt-1.5 text-sm text-muted leading-relaxed">
                  {stage.description}
                </p>
                {stage.supporting_evidence && (
                  <div className="mt-3 bg-navy border border-borderline px-3 py-1.5 font-mono text-xs text-blueaccent break-words">
                    Evidence cue: "{stage.supporting_evidence}"
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-2 bg-navy border border-borderline p-3 text-xs text-muted">
        <AlertCircle className="h-4 w-4 text-blueaccent shrink-0 mt-0.5" />
        <span>
          This sequence models how the submitted indicators typically operate and does not claim unobserved events actually occurred.
        </span>
      </div>
    </div>
  );
}
