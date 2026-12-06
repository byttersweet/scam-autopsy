
import {
  ApiErrorDetail,
  HealthStatus,
  InvestigationResponse,
  SampleCase,
} from "../types/forensics";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export class ApiClientError extends Error {
  code: string;
  retryable: boolean;
  statusCode: number;

  constructor(detail: ApiErrorDetail, statusCode = 500) {
    super(detail.message);
    this.name = "ApiClientError";
    this.code = detail.code;
    this.retryable = detail.retryable;
    this.statusCode = statusCode;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch {
    throw new ApiClientError(
      {
        code: "INVALID_SERVER_RESPONSE",
        message: "Received an unreadable response from the investigation server.",
        retryable: true,
      },
      response.status
    );
  }

  if (!response.ok) {
    const errObj = (payload as { error?: ApiErrorDetail })?.error;

    throw new ApiClientError(
      errObj || {
        code: `HTTP_${response.status}`,
        message: "The investigation request failed. Please try again.",
        retryable: response.status >= 500,
      },
      response.status
    );
  }

  return payload as T;
}

async function safeFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    const response = await fetch(url, {
      ...options,
      signal: options?.signal ?? AbortSignal.timeout(30000),
    });

    return await handleResponse<T>(response);
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }

    const isOffline = !navigator.onLine;
    const isTimeout =
      err instanceof Error && err.name === "TimeoutError";

    throw new ApiClientError(
      {
        code: isOffline
          ? "OFFLINE"
          : isTimeout
            ? "REQUEST_TIMEOUT"
            : "NETWORK_UNAVAILABLE",

        message: isOffline
          ? "You are offline. Check your internet connection and try again."
          : isTimeout
            ? "The request timed out. Please try again."
            : "Unable to reach the SCAM AUTOPSY server. The service may be unavailable. Please try again.",

        retryable: true,
      },
      0
    );
  }
}

export async function checkHealth(): Promise<HealthStatus> {
  return safeFetch<HealthStatus>(
    `${API_BASE_URL}/api/v1/health`
  );
}

export async function fetchSamples(): Promise<SampleCase[]> {
  return safeFetch<SampleCase[]>(
    `${API_BASE_URL}/api/v1/samples`
  );
}

export async function fetchDemoFallback(): Promise<InvestigationResponse> {
  return safeFetch<InvestigationResponse>(
    `${API_BASE_URL}/api/v1/samples/demo-fallback`
  );
}

export async function analyzeText(
  content: string,
  inputType: "text" | "email" = "text",
  language = "auto"
): Promise<InvestigationResponse> {
  return safeFetch<InvestigationResponse>(
    `${API_BASE_URL}/api/v1/analyze`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input_type: inputType,
        content,
        language,
      }),
    }
  );
}

export async function analyzeUrl(
  url: string,
  language = "auto"
): Promise<InvestigationResponse> {
  return safeFetch<InvestigationResponse>(
    `${API_BASE_URL}/api/v1/analyze/url`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        language,
      }),
    }
  );
}

export async function analyzeImage(
  file: File,
  language = "auto"
): Promise<InvestigationResponse> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("language", language);

  return safeFetch<InvestigationResponse>(
    `${API_BASE_URL}/api/v1/analyze/image`,
    {
      method: "POST",
      body: formData,
    }
  );
}
