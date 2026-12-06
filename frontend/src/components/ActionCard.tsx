import { ShieldCheck } from "lucide-react";

interface ActionCardProps {
  index: number;
  action: string;
}

export function ActionCard({ index, action }: ActionCardProps) {
  return (
    <div className="flex items-start gap-3 bg-elevated border border-borderline p-3.5">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center bg-safe/15 border border-safe text-safe font-mono text-xs font-bold">
        {index + 1}
      </div>
      <div className="flex-1 text-sm text-ink leading-relaxed">{action}</div>
      <ShieldCheck className="h-4 w-4 text-safe shrink-0 mt-0.5" />
    </div>
  );
}
