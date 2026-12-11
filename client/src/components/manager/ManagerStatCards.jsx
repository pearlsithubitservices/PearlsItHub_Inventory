import { ShoppingCart, Box, Truck, Users } from "lucide-react";

const stats = [
  { label: "Total Sales", value: "₹ 4,86,320", change: "+12.5%", icon: ShoppingCart, tone: "violet", positive: true },
  { label: "Total Stock Value", value: "₹ 24,85,600", change: "+4.2%", icon: Box, tone: "blue", positive: true },
  { label: "Total Purchases", value: "₹ 1,28,500", change: "-2.1%", icon: Truck, tone: "green", positive: false },
  { label: "Active Employees", value: "12", change: "Currently active", icon: Users, tone: "amber", positive: true },
];

const tones = {
  violet: "bg-violet-100 text-violet-700",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-600",
};

export default function ManagerStatCards() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {stats.map(({ label, value, change, icon: Icon, tone, positive }) => (
        <article key={label} className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
            <Icon size={27} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 truncate text-xl font-extrabold tracking-tight text-slate-900">{value}</p>
            <p className={`mt-1 text-xs font-semibold ${label === "Active Employees" ? "text-slate-500" : positive ? "text-emerald-600" : "text-rose-600"}`}>
              {positive && label !== "Active Employees" ? "↗ " : !positive ? "↘ " : ""}{change}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
