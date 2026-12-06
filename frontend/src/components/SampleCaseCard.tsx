import { ArrowRight, Mail, MessageSquareWarning } from "lucide-react";
import { SampleCase } from "../types/forensics";

interface SampleCaseCardProps {
  sample: SampleCase;
  onInvestigate: (sample: SampleCase) => void;
  disabled?: boolean;
}

export function SampleCaseCard({
  sample,
  onInvestigate,
  disabled = false,
}: SampleCaseCardProps) {
  const Icon = sample.input_type === "email" ? Mail : MessageSquareWarning;

  return (
    <div className="flex flex-col justify-between bg-surface border border-borderline p-5">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-cyanaccent bg-elevated border border-borderline px-2.5 py-1">
            <Icon className="h-3.5 w-3.5" />
            {sample.input_type}
          </span>
          <span className="font-mono text-xs text-muted">{sample.scam_category}</span>
        </div>

        <h3 className="font-heading text-base font-bold text-ink">
          {sample.title}
        </h3>
        <p className="mt-2 text-sm text-muted leading-relaxed">
          {sample.short_description}
        </p>

        <div className="mt-4 bg-navy border border-borderline p-3 font-mono text-xs text-muted line-clamp-3">
          {sample.content}
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onInvestigate(sample)}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-elevated border border-cyanaccent text-cyanaccent font-heading text-sm font-bold hover:bg-cyanaccent hover:text-navy disabled:opacity-50 transition-colors"
      >
        <span>Investigate Case</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
