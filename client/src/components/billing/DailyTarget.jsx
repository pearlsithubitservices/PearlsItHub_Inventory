
import { Target, CheckCircle2 } from "lucide-react";

export default function DailyTarget() {
  const target = 50000;
  const achieved = 46320;
  const remaining = target - achieved;
  const percentage = Math.round((achieved / target) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Target size={23} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">
          Daily Target
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <p className="text-sm text-slate-500">Sales Target</p>
          <h3 className="mt-1 text-xl font-extrabold text-slate-900">
            ₹50,000
          </h3>
        </div>

        <div className="border-l border-slate-200 pl-4">
          <p className="text-sm text-slate-500">Achieved</p>
          <h3 className="mt-1 text-xl font-extrabold text-green-600">
            ₹46,320
          </h3>
        </div>

        <div className="border-l border-slate-200 pl-4">
          <p className="text-sm text-slate-500">Remaining</p>
          <h3 className="mt-1 text-xl font-extrabold text-red-600">
            ₹{remaining.toLocaleString("en-IN")}
          </h3>
        </div>

        <div className="flex items-center justify-center">
          <div className="flex items-center gap-2 rounded-xl bg-green-50 px-3 py-3 text-green-700">
            <CheckCircle2 size={20} />
            <span className="text-lg font-extrabold">{percentage}%</span>
          </div>
        </div>
      </div>

      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-green-500 transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </section>
  );
}
