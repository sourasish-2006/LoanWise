import type { ApplicationHistory as HistoryRecord } from "@/types/loan";

export default function ApplicationHistory({
  records,
  loading,
}: {
  records: HistoryRecord[];
  loading: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Applications</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Recent history</h2>
        </div>
        {loading && (
          <span className="text-xs font-semibold text-slate-500">Refreshing...</span>
        )}
      </div>

      {records.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-500">
          No applications submitted yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 pr-4">ID</th>
                <th className="py-3 pr-4">Prediction</th>
                <th className="py-3 pr-4">Probability</th>
                <th className="py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-4 font-medium">#{record.id}</td>
                  <td className="py-3 pr-4">
                    <span className={record.prediction === "Approved" ? "text-emerald-600" : "text-rose-600"}>
                      {record.prediction}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{(record.approval_probability * 100).toFixed(2)}%</td>
                  <td className="py-3 text-slate-500">
                    {new Date(record.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
