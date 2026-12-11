import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Boxes } from "lucide-react";

const data = [
  { name: "In Stock", value: 1048, color: "#16a34a" },
  { name: "Low Stock", value: 230, color: "#fbbf24" },
  { name: "Out of Stock", value: 150, color: "#f05262" },
];

export default function DepartmentPerformance() {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Boxes size={20} className="text-violet-700" />
        <h3 className="font-extrabold text-slate-900">Inventory Status</h3>
      </div>
      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
        <div className="relative h-44 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
                {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(value) => [Number(value).toLocaleString("en-IN"), "Items"]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-slate-900">{total.toLocaleString("en-IN")}</span>
            <span className="text-[11px] text-slate-500">Total Items</span>
          </div>
        </div>
        <div className="space-y-4">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-600">{item.name}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-slate-900">{item.value.toLocaleString("en-IN")}</span>
                <span className="ml-1 text-xs text-slate-500">({(item.value / total * 100).toFixed(1)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
