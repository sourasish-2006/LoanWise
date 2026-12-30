import type { ApplicationHistory, LoanApplication, PredictionResult } from "@/types/loan";

function getApiUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    throw new Error(
      "API URL is not configured. Set NEXT_PUBLIC_API_URL to the deployed LoanWise backend URL.",
    );
  }
  return configured.replace(/\/+$/, "");
}

export async function predictLoan(
  data: LoanApplication,
): Promise<PredictionResult> {
  const response = await fetch(`${getApiUrl()}/api/v1/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const detail =
      typeof error?.detail === "string"
        ? error.detail
        : "Unable to generate prediction.";
    throw new Error(detail);
  }

  return response.json();
}

export async function getApplicationHistory(): Promise<{
  total: number;
  applications: ApplicationHistory[];
}> {
  const response = await fetch(`${getApiUrl()}/api/v1/history`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to fetch application history.");
  }

  return response.json();
}
