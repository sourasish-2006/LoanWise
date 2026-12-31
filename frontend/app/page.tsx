"use client";

import { useEffect, useState } from "react";
import ApplicationHistory from "@/components/ApplicationHistory";
import EasyModeWizard from "@/components/EasyModeWizard";
import LoanForm from "@/components/LoanForm";
import LoadingSpinner from "@/components/LoadingSpinner";
import Navbar from "@/components/Navbar";
import PredictionResult from "@/components/PredictionResult";
import Sidebar from "@/components/Sidebar";
import { getApplicationHistory, predictLoan } from "@/services/api";
import type {
  ApplicationHistory as HistoryRecord,
  LoanApplication,
  PredictionResult as Result,
} from "@/types/loan";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [error, setError] = useState("");
  const [easyMode, setEasyMode] = useState(true);

  async function refreshHistory() {
    setHistoryLoading(true);
    try {
      const data = await getApplicationHistory();
      setHistory(data.applications);
    } catch {
      // Backend may be offline while viewing UI; form submission surfaces actionable error.
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    void refreshHistory();
  }, []);

  async function handlePrediction(payload: LoanApplication) {
    setLoading(true);
    setError("");
    try {
      const response = await predictLoan(payload);
      setResult(response);
      await refreshHistory();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Prediction failed. Check backend API."
      );
    } finally {
      setLoading(false);
    }
  }

  const approvedCount = history.filter((item) => item.prediction === "Approved").length;
  const approvalRate = history.length
    ? `${Math.round((approvedCount / history.length) * 100)}%`
    : "0%";
  const avgConfidence = history.length
    ? `${Math.round(
        (history.reduce((sum, item) => sum + item.approval_probability, 0) / history.length) *
          100
      )}%`
    : "0%";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <main className="flex-1 space-y-8">
          <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-8 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-300">
              LoanWise AI Decisioning
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Loan Eligibility Screening Dashboard
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
              Run real-time credit screening with calibrated Random Forest probability
              estimates, explainable risk signals, and PostgreSQL audit persistence.
            </p>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              ["Total predictions", String(history.length)],
              ["Approval rate", approvalRate],
              ["Average confidence", avgConfidence],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
              </div>
            ))}
          </section>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Applicant information</h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEasyMode(true)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                      easyMode
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    🔊 Easy Voice Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setEasyMode(false)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                      !easyMode
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    📋 Standard Form
                  </button>
                </div>
              </div>
              {easyMode ? (
                <EasyModeWizard onSubmit={handlePrediction} loading={loading} />
              ) : (
                <LoanForm onSubmit={handlePrediction} loading={loading} />
              )}
            </section>

            <section className="space-y-6 xl:col-span-5">
              {loading && <LoadingSpinner label="Scoring applicant risk profile..." />}
              {!loading && result && <PredictionResult result={result} />}
              {!loading && !result && (
                <div className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                  Submit an application to inspect approval status, probability, and risk factors.
                </div>
              )}
            </section>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold">Recent screening history</h2>
            {historyLoading ? (
              <LoadingSpinner label="Loading screening history..." />
            ) : (
              <ApplicationHistory records={history} loading={historyLoading} />
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
