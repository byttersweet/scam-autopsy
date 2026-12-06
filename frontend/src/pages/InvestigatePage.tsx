import { ChangeEvent, FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  Link2,
  Lock,
  MessageSquareText,
  Play,
  Trash2,
  Upload,
} from "lucide-react";
import {
  analyzeImage,
  analyzeText,
  analyzeUrl,
  ApiClientError,
  fetchDemoFallback,
} from "../services/api";
import { saveInvestigationToHistory } from "../utils/history";
import { OFFLINE_DEMO_FALLBACK } from "../data/demoFallback";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { ErrorPanel } from "../components/ErrorPanel";

type ModeTab = "text" | "email" | "url" | "image";

const EXAMPLE_INTERNSHIP_SCAM =
  "Subject: Official Selection Letter - Summer Software Engineering Internship 2026\n\n" +
  "Congratulations! After reviewing your academic profile, our Talent Acquisition Committee at " +
  "ApexGlobal Tech Solutions has selected you for a paid remote Software Engineering Internship " +
  "(Stipend: ₹35,000/month).\n\n" +
  "To confirm your slot and receive your offer kit, you must pay a refundable onboarding and " +
  "verification deposit of ₹2,500 via UPI within 30 minutes. Failure to complete payment before " +
  "the deadline will result in immediate cancellation of your internship offer and reassignment " +
  "to the waitlist.\n\n" +
  "Complete onboarding at: http://apexglobal-careers-verify.xyz/confirm?token=94821\n" +
  "Do not share this offer code with anyone outside HR.";

const MAX_TEXT_CHARS = 10000;
const MIN_TEXT_CHARS = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"];

export function InvestigatePage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<ModeTab>("text");
  const [textContent, setTextContent] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<{
    code: string;
    message: string;
    retryable: boolean;
  } | null>(null);

  const handleModeChange = (nextMode: ModeTab) => {
    if (isSubmitting) return;
    setMode(nextMode);
    setValidationError(null);
    setApiError(null);
  };

  const handleLoadExample = () => {
    setValidationError(null);
    setApiError(null);
    if (mode === "url") {
      setUrlInput("http://apexglobal-careers-verify.xyz/confirm?token=94821");
    } else {
      if (mode === "image") setMode("email");
      setTextContent(EXAMPLE_INTERNSHIP_SCAM);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    setApiError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.toLowerCase().split(".").pop() || "";
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) || !["png", "jpg", "jpeg"].includes(ext)) {
      setValidationError("Invalid file format. Upload a PNG, JPG, or JPEG screenshot.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError("Screenshot exceeds the 5 MB maximum file size.");
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    setValidationError(null);
  };

  const validateBeforeSubmit = (): boolean => {
    setValidationError(null);
    if (mode === "text" || mode === "email") {
      const trimmed = textContent.trim();
      if (!trimmed) {
        setValidationError("Submission cannot be empty. Paste a suspicious message or email.");
        return false;
      }
      if (trimmed.length < MIN_TEXT_CHARS) {
        setValidationError(`Please enter at least ${MIN_TEXT_CHARS} characters for meaningful forensic analysis.`);
        return false;
      }
      if (trimmed.length > MAX_TEXT_CHARS) {
        setValidationError(`Submission exceeds the ${MAX_TEXT_CHARS.toLocaleString()} character limit.`);
        return false;
      }
      return true;
    }

    if (mode === "url") {
      const trimmed = urlInput.trim();
      if (!trimmed) {
        setValidationError("Enter a URL to inspect.");
        return false;
      }
      if (/\s/.test(trimmed)) {
        setValidationError("URL must not contain spaces or line breaks.");
        return false;
      }
      if (!/^https?:\/\/.+/i.test(trimmed)) {
        setValidationError("URL must begin with http:// or https://.");
        return false;
      }
      try {
        const parsed = new URL(trimmed);
        if (!parsed.hostname) {
          setValidationError("URL must include a valid hostname.");
          return false;
        }
      } catch {
        setValidationError("The entered URL is not syntactically valid.");
        return false;
      }
      return true;
    }

    if (mode === "image") {
      if (!imageFile) {
        setValidationError("Upload a PNG, JPG, or JPEG screenshot before starting the autopsy.");
        return false;
      }
      return true;
    }

    return false;
  };

  const runAnalysis = async () => {
    if (isSubmitting) return;
    if (!validateBeforeSubmit()) return;

    setIsSubmitting(true);
    setApiError(null);

    try {
      let result;
      if (mode === "url") {
        result = await analyzeUrl(urlInput.trim());
      } else if (mode === "image" && imageFile) {
        result = await analyzeImage(imageFile);
      } else {
        result = await analyzeText(textContent.trim(), mode === "email" ? "email" : "text");
      }
      saveInvestigationToHistory(result);
      navigate(`/results/${result.investigation_id}`, {
        state: { investigation: result },
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setApiError({
          code: err.code,
          message: err.message,
          retryable: err.retryable,
        });
      } else {
        setApiError({
          code: "UNEXPECTED_ERROR",
          message: "An unexpected client error occurred. Please retry.",
          retryable: true,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const handleOpenDemoFallback = async () => {
    try {
      const demo = await fetchDemoFallback();
      navigate(`/results/${demo.investigation_id}`, {
        state: { investigation: demo },
      });
    } catch {
      navigate(`/results/${OFFLINE_DEMO_FALLBACK.investigation_id}`, {
        state: { investigation: OFFLINE_DEMO_FALLBACK },
      });
    }
  };

  if (isSubmitting) {
    return (
      <div className="max-w-3xl mx-auto">
        <LoadingOverlay />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-surface border border-borderline p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-borderline">
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-ink">
              Submit Suspicious Evidence
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5">
              Select an input format below and run a forensic investigation.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadExample}
            className="inline-flex items-center gap-2 px-3 py-2 bg-elevated border border-borderline text-xs font-mono text-cyanaccent hover:border-cyanaccent transition-colors"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Load Example Input</span>
          </button>
        </div>

        {/* Input-type selector */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist">
          {(
            [
              { id: "text", label: "Message / SMS", icon: MessageSquareText },
              { id: "email", label: "Email", icon: FileText },
              { id: "url", label: "Suspicious URL", icon: Link2 },
              { id: "image", label: "Screenshot", icon: ImageIcon },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => handleModeChange(id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 border text-xs sm:text-sm font-heading font-semibold transition-colors ${
                mode === id
                  ? "bg-elevated border-cyanaccent text-cyanaccent"
                  : "bg-navy border-borderline text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {(mode === "text" || mode === "email") && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="suspicious-text-input"
                  className="font-mono text-xs uppercase tracking-wider text-muted"
                >
                  {mode === "email"
                    ? "Suspicious Email Content (Headers / Body)"
                    : "Suspicious Message Content"}
                </label>
                <span
                  className={`font-mono text-xs ${
                    textContent.length > MAX_TEXT_CHARS
                      ? "text-danger"
                      : "text-muted"
                  }`}
                >
                  {textContent.length.toLocaleString()} / {MAX_TEXT_CHARS.toLocaleString()}
                </span>
              </div>

              <textarea
                id="suspicious-text-input"
                rows={9}
                value={textContent}
                onChange={(e) => {
                  setTextContent(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Paste the suspicious SMS, WhatsApp message, internship offer, or email body here..."
                className="w-full bg-navy border border-borderline p-3.5 font-sans text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-cyanaccent"
              />

              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span>Minimum 10 characters required.</span>
                {textContent && (
                  <button
                    type="button"
                    onClick={() => setTextContent("")}
                    className="inline-flex items-center gap-1 text-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear text</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {mode === "url" && (
            <div>
              <label
                htmlFor="suspicious-url-input"
                className="block font-mono text-xs uppercase tracking-wider text-muted mb-2"
              >
                Suspicious URL (Static Structural Analysis Only)
              </label>
              <input
                id="suspicious-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="https://example-verify-login.xyz/confirm?token=123"
                className="w-full bg-navy border border-borderline px-3.5 py-3 font-mono text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-cyanaccent"
              />
              <p className="mt-2 text-xs text-muted">
                Safety note: SCAM AUTOPSY inspects domain syntax, subdomains, shorteners, and parameters statically without ever opening or fetching the link.
              </p>
            </div>
          )}

          {mode === "image" && (
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-muted mb-2">
                Screenshot Upload (PNG, JPG, JPEG — Max 5 MB)
              </label>

              {!imageFile ? (
                <label className="flex flex-col items-center justify-center border border-dashed border-borderline bg-navy p-8 cursor-pointer hover:border-cyanaccent transition-colors">
                  <Upload className="h-8 w-8 text-cyanaccent mb-3" />
                  <span className="font-heading text-sm font-semibold text-ink">
                    Click to select a screenshot image
                  </span>
                  <span className="mt-1 font-mono text-xs text-muted">
                    PNG, JPG, or JPEG up to 5 MB
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="bg-navy border border-borderline p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="font-mono text-xs text-ink truncate">
                      {imageFile.name} ({(imageFile.size / 1024).toFixed(1)} KB)
                    </div>
                    <button
                      type="button"
                      onClick={clearImage}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-elevated border border-borderline text-xs text-danger hover:border-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                  {imagePreviewUrl && (
                    <img
                      src={imagePreviewUrl}
                      alt="Uploaded screenshot preview"
                      className="max-h-64 border border-borderline object-contain bg-surface"
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {validationError && (
            <div
              className="flex items-start gap-2.5 bg-danger/15 border border-danger p-3.5 text-sm text-danger"
              role="alert"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <Lock className="h-3.5 w-3.5 text-safe shrink-0" />
              <span>
                Content is analysed as untrusted data. Avoid submitting passwords or personal IDs.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-cyanaccent text-navy font-heading text-sm font-bold hover:bg-blueaccent disabled:opacity-50 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>Perform Autopsy</span>
            </button>
          </div>
        </form>
      </div>

      {apiError && (
        <ErrorPanel
          code={apiError.code}
          message={apiError.message}
          retryable={apiError.retryable}
          onRetry={() => void runAnalysis()}
          onViewDemoFallback={() => void handleOpenDemoFallback()}
        />
      )}
    </div>
  );
}
