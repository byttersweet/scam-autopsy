import { jsPDF } from "jspdf";
import { InvestigationResponse } from "../types/forensics";

function sanitizePdfText(text: string): string {
  return text
    .replace(/₹/g, "INR ")
    .replace(/€/g, "EUR ")
    .replace(/£/g, "GBP ")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

export function downloadForensicPdf(investigation: InvestigationResponse): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(32);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(text, margin, y);
    y += 8;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addWrappedText = (text: string, fontSize = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(sanitizePdfText(text), maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += fontSize + 4;
    }
    y += 4;
  };

  const r = investigation.result;

  // Report Header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(11, 18, 32);
  doc.text("SCAM AUTOPSY — FORENSIC INVESTIGATION REPORT", margin, y);
  y += 20;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Investigation ID: ${investigation.investigation_id}`, margin, y);
  y += 13;
  doc.text(`Generated: ${new Date(investigation.created_at).toUTCString()}   |   Input Type: ${investigation.input_type.toUpperCase()}   |   Language: ${r.detected_language}`, margin, y);
  y += 18;

  if (investigation.is_demo_fallback) {
    addWrappedText("NOTICE: Cached offline demonstration report (not a live AI analysis).", 10, true, [180, 83, 9]);
  }

  addHeading("1. RISK ASSESSMENT");
  addWrappedText(
    `Classification: ${r.risk_level}   |   Risk Score: ${r.risk_score}/100   |   Model Confidence: ${Math.round(r.confidence * 100)}%`,
    11,
    true
  );
  addWrappedText(`Category: ${r.scam_category}`, 10, true);
  addWrappedText(r.summary, 10);

  addHeading("2. SUSPICIOUS EVIDENCE");
  if (r.evidence.length === 0) {
    addWrappedText("No suspicious verbatim phrases were extracted from the submission.", 10);
  } else {
    r.evidence.forEach((item, index) => {
      addWrappedText(
        `${index + 1}. [${item.severity}] ${item.type}: "${item.phrase}"`,
        10,
        true
      );
      addWrappedText(item.explanation, 9.5);
    });
  }

  addHeading("3. PSYCHOLOGICAL MANIPULATION TECHNIQUES");
  if (r.manipulation_techniques.length === 0) {
    addWrappedText("No psychological manipulation tactics identified.", 10);
  } else {
    r.manipulation_techniques.forEach((tech) => {
      addWrappedText(`- ${tech.name}: ${tech.explanation}`, 10);
    });
  }

  addHeading("4. SCAM ANATOMY MAP (RECONSTRUCTED ATTACK SEQUENCE)");
  r.attack_sequence.forEach((step) => {
    addWrappedText(`Step ${step.step}: ${step.title}`, 10, true);
    addWrappedText(step.description, 9.5);
    if (step.supporting_evidence) {
      addWrappedText(`Evidence reference: "${step.supporting_evidence}"`, 9, false, [71, 85, 105]);
    }
  });

  addHeading("5. ATTACKER LIKELY OBJECTIVE");
  addWrappedText(`Primary Objective: ${r.attacker_objective_details.primary_objective}`, 10);
  addWrappedText(`Induced Action: ${r.attacker_objective_details.induced_action}`, 10);
  if (r.attacker_objective_details.targeted_assets.length > 0) {
    addWrappedText(`Targeted Assets: ${r.attacker_objective_details.targeted_assets.join(", ")}`, 10);
  }
  addWrappedText(`Potential Harm: ${r.attacker_objective_details.potential_harm}`, 10);

  addHeading("6. RECOMMENDED PROTECTIVE ACTIONS");
  r.recommended_actions.forEach((action, idx) => {
    addWrappedText(`${idx + 1}. ${action}`, 10);
  });

  addHeading("7. UNCERTAINTY & LIMITATIONS");
  r.uncertainty_notes.forEach((note) => {
    addWrappedText(`- ${note}`, 9.5, false, [71, 85, 105]);
  });

  const safeId = investigation.investigation_id.slice(0, 8);
  doc.save(`scam-autopsy-report-${safeId}.pdf`);
}

export function formatFindingsForClipboard(investigation: InvestigationResponse): string {
  const r = investigation.result;
  const lines = [
    "SCAM AUTOPSY — FORENSIC INVESTIGATION SUMMARY",
    `Investigation ID: ${investigation.investigation_id}`,
    `Risk Level: ${r.risk_level} (Score: ${r.risk_score}/100 | Confidence: ${Math.round(r.confidence * 100)}%)`,
    `Scam Category: ${r.scam_category}`,
    `Summary: ${r.summary}`,
    "",
    "Suspicious Evidence:",
    ...(r.evidence.length
      ? r.evidence.map((e, i) => `  ${i + 1}. [${e.severity}] "${e.phrase}" — ${e.explanation}`)
      : ["  None identified."]),
    "",
    "Manipulation Techniques:",
    ...(r.manipulation_techniques.length
      ? r.manipulation_techniques.map((m) => `  - ${m.name}: ${m.explanation}`)
      : ["  None identified."]),
    "",
    "Scam Anatomy Map:",
    ...r.attack_sequence.map((s) => `  ${s.step}. ${s.title}: ${s.description}`),
    "",
    "Recommended Actions:",
    ...r.recommended_actions.map((a, i) => `  ${i + 1}. ${a}`),
  ];
  return lines.join("\n");
}
