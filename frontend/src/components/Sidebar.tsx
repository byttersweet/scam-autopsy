import { NavLink } from "react-router-dom";
import {
  FileSearch,
  FolderOpen,
  History,
  LayoutDashboard,
  ShieldAlert,
  X,
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/investigate", label: "New Investigation", icon: FileSearch },
  { to: "/samples", label: "Sample Cases", icon: FolderOpen },
  { to: "/history", label: "Investigation History", icon: History },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-surface border-r border-borderline">
      <div className="flex items-center justify-between px-5 py-5 border-b border-borderline">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-3 text-ink"
        >
          <div className="flex h-9 w-9 items-center justify-center bg-elevated border border-cyanaccent text-cyanaccent">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="font-heading text-base font-bold tracking-wide text-ink">
              SCAM AUTOPSY
            </div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
              Forensic Engine
            </div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-muted hover:text-ink border border-borderline bg-elevated"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Primary navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-sm font-medium border transition-colors ${
                isActive
                  ? "bg-elevated border-cyanaccent text-cyanaccent"
                  : "bg-transparent border-transparent text-muted hover:bg-elevated hover:text-ink hover:border-borderline"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-borderline bg-navy">
        <div className="font-mono text-[11px] uppercase tracking-wider text-cyanaccent mb-1">
          Privacy Guarantee
        </div>
        <p className="text-xs leading-relaxed text-muted">
          No login required. Submitted URLs are never visited. History stays in your local browser.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] h-full">{navContent}</div>
          <button
            type="button"
            aria-label="Close overlay"
            onClick={onCloseMobile}
            className="flex-1 bg-navy/80"
          />
        </div>
      )}
    </>
  );
}
