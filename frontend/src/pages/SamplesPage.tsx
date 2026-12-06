import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  analyzeText,
  ApiClientError,
  fetchDemoFallback,
  fetchSamples,
} from "../services/api";
import { SampleCase } from "../types/forensics";
import { saveInvestigationToHistory } from "../utils/history";
import { OFFLINE_DEMO_FALLBACK } from "../data/demoFallback";
import { SampleCaseCard } from "../components/SampleCaseCard";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { ErrorPanel } from "../components/ErrorPanel";

export function SamplesPage() {
  const navigate = useNavigate();
  const [samples, setSamples] = useState<SampleCase[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [analyzingSample, setAnalyzingSample] = useState<SampleCase | null>(null);
  const [analysisError, setAnalysisError] = useState<{
    code: string;
    message: string;
    retryable: boolean;
  } | null>(null);

  const load = async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const data = await fetchSamples();
      setSamples(data);
    } catch (err) {
      setListError(
        err instanceof Error
          ? err.message
          : "Unable to load sample cases from the backend."
      );
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleInvestigateSample = async (sample: SampleCase) => {
    setAnalyzingSample(sample);
    setAnalysisError(null);
    try {
      const result = await analyzeText(sample.content, sample.input_type);
      saveInvestigationToHistory(result);
      navigate(`/results/${result.investigation_id}`, {
        state: { investigation: result },
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setAnalysisError({
          code: err.code,
          message: err.message,
          retryable: err.retryable,
        });
      } else {
        setAnalysisError({
          code: "UNEXPECTED_ERROR",
          message: "Failed to run live analysis on the selected sample case.",
          retryable: true,
        });
      }
      setAnalyzingSample(null);
    }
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

  if (analyzingSample) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="bg-surface border border-borderline p-4 font-mono text-xs text-muted">
          Running live backend forensic analysis on sample:{" "}
          <span className="text-ink">{analyzingSample.title}</span>
        </div>
        <LoadingOverlay />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-borderline p-5">
        <h2 className="font-heading text-lg font-bold text-ink">
          Preloaded Demonstration Scenarios
        </h2>
        <p className="mt-1 text-sm text-muted">
          Each sample submits real text through the live backend validation, deterministic heuristic engine, and Gemini AI pipeline.
        </p>
      </div>

      {analysisError && (
        <ErrorPanel
          code={analysisError.code}
          message={analysisError.message}
          retryable={analysisError.retryable}
          onViewDemoFallback={() => void handleOpenDemoFallback()}
        />
      )}

      {loadingList ? (
        <div className="bg-surface border border-borderline p-6 font-mono text-sm text-muted">
          Loading sample cases from backend...
        </div>
      ) : listError ? (
        <ErrorPanel
          code="SAMPLES_LOAD_FAILED"
          message={listError}
          retryable={true}
          onRetry={() => void load()}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {samples.map((sample) => (
            <SampleCaseCard
              key={sample.id}
              sample={sample}
              onInvestigate={(s) => void handleInvestigateSample(s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
