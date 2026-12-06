import { InvestigationResponse } from "../types/forensics";

const HISTORY_STORAGE_KEY = "scam_autopsy_history_v1";
const MAX_HISTORY_ITEMS = 25;

export function loadInvestigationHistory(): InvestigationResponse[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as InvestigationResponse[];
  } catch {
    return [];
  }
}

export function saveInvestigationToHistory(report: InvestigationResponse): void {
  if (report.is_demo_fallback) {
    return;
  }
  try {
    const existing = loadInvestigationHistory().filter(
      (item) => item.investigation_id !== report.investigation_id
    );
    const updated = [report, ...existing].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getInvestigationById(investigationId: string): InvestigationResponse | null {
  const items = loadInvestigationHistory();
  return items.find((item) => item.investigation_id === investigationId) || null;
}

export function deleteInvestigationFromHistory(investigationId: string): InvestigationResponse[] {
  const updated = loadInvestigationHistory().filter(
    (item) => item.investigation_id !== investigationId
  );
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearInvestigationHistory(): void {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
