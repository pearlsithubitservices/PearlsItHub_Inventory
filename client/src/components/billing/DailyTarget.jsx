import { Target } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function DailyTarget({ today }) {
  const metrics = [
    { label: "Sales today", value: formatCurrency(today.sales), color: "text-violet-700" },
    { label: "Bills today", value: today.bills, color: "text-slate-900" },
    { label: "Customers served", value: today.customersServed, color: "text-green-600" },
    { label: "Items sold", value: today.itemsSold, color: "text-orange-600" },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Target size={23} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">Today's Billing</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <p className="text-sm text-slate-500">{metric.label}</p>
            <h3 className={`mt-1 text-xl font-extrabold ${metric.color}`}>{metric.value}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
