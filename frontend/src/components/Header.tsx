import { Link } from "react-router-dom";
import { Menu, Plus, ShieldCheck } from "lucide-react";
import { HealthStatus } from "../types/forensics";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobile: () => void;
  health: HealthStatus | null;
  healthChecked: boolean;
}

export function Header({ title, subtitle, onOpenMobile, health, healthChecked }: HeaderProps) {
  const isOnline = health?.status === "ok";
  const isDegraded = health?.status === "degraded";
  const isOffline = healthChecked && !health;

  return (
    <header className="border-b border-borderline bg-surface px-4 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-2 border border-borderline bg-elevated text-ink hover:border-cyanaccent shrink-0"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-heading text-lg sm:text-xl font-bold text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-muted leading-snug">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-borderline bg-navy font-mono text-xs"
            title={
              isOnline
                ? `AI Engine Ready (${health?.gemini_model})`
                : isDegraded
                ? "Backend running; AI configuration warning"
                : isOffline
                ? "Backend API unreachable"
                : "Checking backend connection"
            }
          >
            <span
              className={`h-2 w-2 ${
                isOnline
                  ? "bg-safe"
                  : isDegraded
                  ? "bg-warning"
                  : isOffline
                  ? "bg-danger"
                  : "bg-muted"
              }`}
            />
            <span className="text-muted">
              {isOnline
                ? "AI ONLINE"
                : isDegraded
                ? "AI UNCONFIGURED"
                : isOffline
                ? "API OFFLINE"
                : "API CHECK"}
            </span>
          </div>

          <Link
            to="/investigate"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-cyanaccent text-navy font-heading text-xs sm:text-sm font-bold hover:bg-blueaccent transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Autopsy</span>
          </Link>
        </div>
      </div>

      <div className="mt-2 sm:hidden flex items-center gap-2 text-xs font-mono text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-cyanaccent shrink-0" />
        <span>
          {isOnline
            ? `Backend Connected (${health?.gemini_model})`
            : isDegraded
            ? "Backend Connected (Gemini Key Needed)"
            : isOffline
            ? "Backend Offline"
            : "Checking backend..."}
        </span>
      </div>
    </header>
  );
}
