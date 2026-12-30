"use client";

import { useEffect, useState } from "react";
import ApplicationHistory from "@/components/ApplicationHistory";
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

  async function refreshHistory() {
    setHistoryLoading(true);
    try {
      const response = await getApplicationHistory();
      setHistory(response.applications);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch application history.",
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitialHistory() {
      try {
        const response = await getApplicationHistory();
        if (active) {
          setHistory(response.applications);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to fetch application history.",
          );
        }
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    }

    void loadInitialHistory();
    return () => {
      active = false;
    };
  }, []);

  async function handlePrediction(data: LoanApplication) {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await predictLoan(data);
      setResult(response);
      await refreshHistory();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  const approvedCount = history.filter(
    (record) => record.prediction === "Approved",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main id="dashboard" className="min-w-0 flex-1 px-4 py-8 sm:px-7 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <header className="mb-8">
              <p className="text-sm font-bold text-blue-600">LoanWise Dashboard</p>
              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                AI loan eligibility screener
              </h1>
              <p className="mt-3 max-w-2xl text-slate-600">
                Demonstrate a historical loan approval classification with an
                educational machine-learning model.
              </p>
            </header>

            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Applications</p>
                <p className="mt-2 text-2xl font-bold">{history.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Historical approvals</p>
                <p className="mt-2 text-2xl font-bold text-emerald-600">{approvedCount}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Prediction engine</p>
                <p className="mt-2 text-lg font-bold">Random Forest</p>
              </div>
            </div>

            <div className="grid gap-7 xl:grid-cols-[1.15fr_0.85fr]">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <h2 className="mb-6 text-xl font-bold">Applicant information</h2>
                <LoanForm onSubmit={handlePrediction} loading={loading} />
              </section>

              <section className="min-w-0">
                {loading && (
                  <div className="rounded-2xl border border-slate-200 bg-white">
                    <LoadingSpinner label="Analysing application..." />
                  </div>
                )}
                {error && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                    {error}
                  </div>
                )}
                {result && <PredictionResult result={result} />}
                {!loading && !error && !result && (
                  <div className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                    Your prediction result will appear here.
                  </div>
                )}
              </section>
            </div>

            <div id="history" className="mt-7">
              <ApplicationHistory records={history} loading={historyLoading} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
