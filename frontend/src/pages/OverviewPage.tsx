import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileSearch,
  FolderOpen,
  GitCommitHorizontal,
  Image as ImageIcon,
  Link2,
  Lock,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";

const SAMPLE_PREVIEWS = [
  {
    title: "Fake Internship Offer",
    category: "Recruitment Advance Fee",
    cue: "Requests a refundable ₹2,500 onboarding deposit within 30 minutes via UPI.",
  },
  {
    title: "Fake Bank Account Suspension",
    category: "Credential Phishing",
    cue: "Threatens account block in 2 hours and links to a lookalike KYC verification site.",
  },
  {
    title: "Fake Parcel Delivery Fee",
    category: "Delivery Advance Fee",
    cue: "Demands ₹49 redelivery payment through a shortened link.",
  },
  {
    title: "Lottery or Prize Scam",
    category: "Advance-Fee Prize Fraud",
    cue: "Announces an unexpected cash award requiring secrecy and a clearance fee.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Submit Suspicious Content",
    description:
      "Paste a suspicious message, email, URL, or screenshot without logging in or sharing personal data.",
  },
  {
    step: "02",
    title: "Deterministic & AI Forensics",
    description:
      "Static heuristic checks and contextual AI analysis inspect phrases, links, and manipulation tactics.",
  },
  {
    step: "03",
    title: "Inspect Scam Anatomy Map",
    description:
      "Review verbatim evidence and a stage-by-stage reconstruction of how the attack tries to progress.",
  },
  {
    step: "04",
    title: "Take Protective Action",
    description:
      "Follow clear verification steps and export a PDF forensic report if you need to escalate or share.",
  },
];

export function OverviewPage() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="bg-surface border border-borderline p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-navy border border-borderline font-mono text-xs uppercase tracking-wider text-cyanaccent mb-4">
          <span>AI Digital Forensics &amp; Scam Intelligence</span>
        </div>

        <h2 className="font-heading text-2xl sm:text-4xl font-bold text-ink tracking-tight max-w-3xl">
          Every scam leaves clues. We uncover them.
        </h2>

        <p className="mt-4 text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
          Expose digital deception with AI-powered forensic investigations. Understand the manipulation, identify the evidence and protect yourself.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/investigate"
            className="inline-flex items-center gap-2 px-5 py-3 bg-cyanaccent text-navy font-heading text-sm font-bold hover:bg-blueaccent transition-colors"
          >
            <FileSearch className="h-4 w-4" />
            <span>Start Investigation</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/samples"
            className="inline-flex items-center gap-2 px-5 py-3 bg-elevated border border-borderline text-ink font-heading text-sm font-semibold hover:border-cyanaccent transition-colors"
          >
            <FolderOpen className="h-4 w-4 text-blueaccent" />
            <span>Explore Sample Cases</span>
          </Link>
        </div>

        {/* Supported Inputs */}
        <div className="mt-8 pt-6 border-t border-borderline grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-start gap-3 bg-navy border border-borderline p-3.5">
            <MessageSquareText className="h-5 w-5 text-cyanaccent shrink-0 mt-0.5" />
            <div>
              <div className="font-heading text-sm font-bold text-ink">
                Text &amp; Emails
              </div>
              <p className="text-xs text-muted mt-0.5">
                SMS, WhatsApp, job offers, and phishing emails.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-navy border border-borderline p-3.5">
            <Link2 className="h-5 w-5 text-blueaccent shrink-0 mt-0.5" />
            <div>
              <div className="font-heading text-sm font-bold text-ink">
                URL Structural Checks
              </div>
              <p className="text-xs text-muted mt-0.5">
                Static link inspection without visiting the destination.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-navy border border-borderline p-3.5">
            <ImageIcon className="h-5 w-5 text-cyanaccent shrink-0 mt-0.5" />
            <div>
              <div className="font-heading text-sm font-bold text-ink">
                Screenshot Analysis
              </div>
              <p className="text-xs text-muted mt-0.5">
                Upload PNG or JPG screenshots for multimodal extraction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <GitCommitHorizontal className="h-5 w-5 text-cyanaccent" />
            <h3 className="font-heading text-lg font-bold text-ink">
              How It Works
            </h3>
          </div>
          <span className="font-mono text-xs text-muted uppercase">
            4-Step Forensic Pipeline
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="bg-surface border border-borderline p-5"
            >
              <div className="font-mono text-xs font-bold text-cyanaccent mb-2">
                STEP {item.step}
              </div>
              <h4 className="font-heading text-sm font-bold text-ink">
                {item.title}
              </h4>
              <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Case Previews */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-heading text-lg font-bold text-ink">
              Preloaded Forensic Scenarios
            </h3>
            <p className="text-xs sm:text-sm text-muted">
              Test the live backend analysis pipeline with common digital fraud patterns.
            </p>
          </div>
          <Link
            to="/samples"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-cyanaccent hover:underline"
          >
            <span>VIEW ALL SAMPLES</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAMPLE_PREVIEWS.map((sample) => (
            <div
              key={sample.title}
              className="bg-surface border border-borderline p-4 flex flex-col justify-between"
            >
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-blueaccent">
                  {sample.category}
                </div>
                <h4 className="mt-1 font-heading text-base font-bold text-ink">
                  {sample.title}
                </h4>
                <p className="mt-1.5 text-sm text-muted">{sample.cue}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Safety Disclaimer */}
      <section className="bg-surface border border-borderline p-5 flex flex-col sm:flex-row items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-elevated border border-borderline text-safe">
          <Lock className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-sm font-bold text-ink">
              Privacy &amp; Safety Notice
            </h3>
            <ShieldCheck className="h-4 w-4 text-safe" />
          </div>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            SCAM AUTOPSY is an AI-assisted forensic triage tool, not a certified law-enforcement system. Do not submit unnecessary sensitive personal data such as passwords, OTPs, or government ID numbers. Submitted URLs are inspected structurally and are never visited by our servers.
          </p>
        </div>
      </section>
    </div>
  );
}
