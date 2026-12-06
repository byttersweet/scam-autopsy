import { BrainCircuit } from "lucide-react";
import { ManipulationTechnique } from "../types/forensics";

interface ManipulationCardProps {
  technique: ManipulationTechnique;
}

export function ManipulationCard({ technique }: ManipulationCardProps) {
  return (
    <div className="bg-elevated border border-borderline p-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center bg-surface border border-warning text-warning shrink-0">
          <BrainCircuit className="h-4 w-4" />
        </div>
        <h4 className="font-heading text-sm font-bold text-ink">
          {technique.name}
        </h4>
      </div>
      <p className="mt-2.5 text-sm text-muted leading-relaxed">
        {technique.explanation}
      </p>
    </div>
  );
}
