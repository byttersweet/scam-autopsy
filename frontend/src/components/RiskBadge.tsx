import { AlertOctagon, AlertTriangle, HelpCircle, ShieldCheck } from "lucide-react";
import { RiskLevel } from "../types/forensics";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "lg";
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    bg: string;
    border: string;
    text: string;
    label: string;
    Icon: typeof ShieldCheck;
  }
> = {
  HIGH: {
    bg: "bg-danger/15",
    border: "border-danger",
    text: "text-danger",
    label: "HIGH RISK",
    Icon: AlertOctagon,
  },
  SUSPICIOUS: {
    bg: "bg-warning/15",
    border: "border-warning",
    text: "text-warning",
    label: "SUSPICIOUS",
    Icon: AlertTriangle,
  },
  LOW: {
    bg: "bg-safe/15",
    border: "border-safe",
    text: "text-safe",
    label: "LOW RISK",
    Icon: ShieldCheck,
  },
  INCONCLUSIVE: {
    bg: "bg-blueaccent/15",
    border: "border-blueaccent",
    text: "text-blueaccent",
    label: "INCONCLUSIVE",
    Icon: HelpCircle,
  },
};

export function RiskBadge({ level, size = "sm" }: RiskBadgeProps) {
  const cfg = RISK_STYLES[level] || RISK_STYLES.INCONCLUSIVE;
  const Icon = cfg.Icon;
  const padding = size === "lg" ? "px-3.5 py-1.5 text-sm" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-mono font-semibold tracking-wider uppercase ${cfg.bg} ${cfg.border} ${cfg.text} ${padding}`}
    >
      <Icon className={size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"} />
      <span>{cfg.label}</span>
    </span>
  );
}
