import { AlertOctagon, FileText, RefreshCw } from "lucide-react";

interface ErrorPanelProps {
  code: string;
  message: string;
  retryable: boolean;
  onRetry?: () => void;
  onViewDemoFallback?: () => void;
}

export function ErrorPanel({
  code,
  message,
  retryable,
  onRetry,
  onViewDemoFallback,
}: ErrorPanelProps) {
  return (
    <div className="bg-surface border border-danger p-6" role="alert">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-danger/15 border border-danger text-danger">
          <AlertOctagon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xs uppercase tracking-wider text-danger">
            Investigation Error — {code}
          </div>
          <h3 className="mt-1 font-heading text-base font-bold text-ink">
            Analysis Could Not Be Completed
          </h3>
          <p className="mt-1.5 text-sm text-muted leading-relaxed">{message}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {retryable && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyanaccent text-navy font-heading text-sm font-bold hover:bg-blueaccent transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry Analysis</span>
              </button>
            )}

            {onViewDemoFallback && (
              <button
                type="button"
                onClick={onViewDemoFallback}
                className="inline-flex items-center gap-2 px-4 py-2 bg-elevated border border-borderline text-ink font-heading text-sm font-medium hover:border-cyanaccent transition-colors"
              >
                <FileText className="h-4 w-4 text-blueaccent" />
                <span>View Cached Demo Report (Offline Fallback)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
