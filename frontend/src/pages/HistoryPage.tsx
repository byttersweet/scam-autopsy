import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, FileSearch, Trash2 } from "lucide-react";
import { InvestigationResponse } from "../types/forensics";
import {
  clearInvestigationHistory,
  deleteInvestigationFromHistory,
  loadInvestigationHistory,
} from "../utils/history";
import { RiskBadge } from "../components/RiskBadge";

export function HistoryPage() {
  const [items, setItems] = useState<InvestigationResponse[]>(() =>
    loadInvestigationHistory()
  );

  const handleDelete = (id: string) => {
    const updated = deleteInvestigationFromHistory(id);
    setItems(updated);
  };

  const handleClearAll = () => {
    clearInvestigationHistory();
    setItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-borderline p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-ink">
            Local Investigation History
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Reports are stored only in your browser&apos;s local storage and are never persisted on a shared server.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-elevated border border-borderline text-xs font-heading font-semibold text-danger hover:border-danger transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete All History</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-surface border border-borderline p-8 text-center space-y-4">
          <div className="font-heading text-base font-bold text-ink">
            No Saved Investigations Yet
          </div>
          <p className="text-sm text-muted max-w-md mx-auto">
            Completed forensic reports will appear here automatically so you can revisit findings or download PDF copies.
          </p>
          <Link
            to="/investigate"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyanaccent text-navy font-heading text-sm font-bold hover:bg-blueaccent transition-colors"
          >
            <FileSearch className="h-4 w-4" />
            <span>Start Investigation</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.investigation_id}
              className="bg-surface border border-borderline p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <RiskBadge level={item.result.risk_level} />
                  <span className="font-mono text-xs text-blueaccent bg-elevated border border-borderline px-2 py-0.5">
                    {item.result.scam_category}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    Score: {item.result.risk_score}/100
                  </span>
                </div>

                <p className="text-sm text-ink truncate max-w-2xl">
                  {item.input_preview}
                </p>

                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted">
                  <span>{new Date(item.created_at).toLocaleString()}</span>
                  <span>|</span>
                  <span>ID: {item.investigation_id.slice(0, 8)}</span>
                  <span>|</span>
                  <span>INPUT: {item.input_type.toUpperCase()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/results/${item.investigation_id}`}
                  state={{ investigation: item }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-elevated border border-cyanaccent text-xs font-heading font-bold text-cyanaccent hover:bg-cyanaccent hover:text-navy transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Report</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleDelete(item.investigation_id)}
                  className="p-2 bg-elevated border border-borderline text-muted hover:text-danger hover:border-danger transition-colors"
                  aria-label={`Delete investigation ${item.investigation_id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
