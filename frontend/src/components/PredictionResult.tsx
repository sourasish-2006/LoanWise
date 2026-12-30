import type { PredictionResult as Result } from "@/types/loan";

export default function PredictionResult({ result }: { result: Result }) {
  const probability = result.approval_probability * 100;
  const approved = result.prediction.toLowerCase() === "approved";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Prediction result</p>
          <h2 className={`mt-2 text-3xl font-bold ${approved ? "text-emerald-600" : "text-rose-600"}`}>
            {result.prediction}
          </h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${approved ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
          Historical classification
        </span>
      </div>

      <div className="mt-7">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-600">Estimated historical approval probability</span>
          <strong>{probability.toFixed(2)}%</strong>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${approved ? "bg-emerald-500" : "bg-blue-600"}`}
            style={{ width: `${Math.min(100, Math.max(0, probability))}%` }}
          />
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-600">
        Model threshold: <strong>{(result.threshold * 100).toFixed(2)}%</strong>
      </p>
      <p className="mt-4 text-sm text-slate-700">{result.message}</p>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        <strong>Educational disclaimer:</strong> {result.disclaimer} This is a
        historical classification demonstration, not a lending recommendation,
        repayment forecast, or real loan approval.
      </div>
    </section>
  );
}
