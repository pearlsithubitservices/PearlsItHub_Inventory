import { ClipboardList } from "lucide-react";

export default function TodayTasks({ orderQueue }) {
  const rows = [
    ["Pending orders", orderQueue.pending],
    ["Confirmed orders", orderQueue.confirmed],
    ["Cancelled orders", orderQueue.cancelled],
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList size={22} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">Order Queue</h3>
      </div>
      <div className="space-y-4">
        {rows.map(([label, count]) => (
          <div key={label} className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium text-slate-700">{label}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-800">{count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
