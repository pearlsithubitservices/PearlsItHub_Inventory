import {
  Coins,
  FileText,
  Users,
  ShoppingBag,
} from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function BillingStatCards({ stats }) {
  const cards = [
    { title: "Sales in Period", value: formatCurrency(stats.sales), icon: Coins, bg: "bg-violet-100", text: "text-violet-600" },
    { title: "Bills Created", value: stats.bills, icon: FileText, bg: "bg-blue-100", text: "text-blue-600" },
    { title: "Customers Served", value: stats.customersServed, icon: Users, bg: "bg-green-100", text: "text-green-600" },
    { title: "Items Sold", value: stats.itemsSold, icon: ShoppingBag, bg: "bg-orange-100", text: "text-orange-600" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ title, value, icon: Icon, bg, text }) => (
        <div
          key={title}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${bg}`}>
            <Icon size={25} className={text} />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-1 text-2xl font-extrabold text-slate-900">{value}</h3>
        </div>
      ))}
    </div>
  );
}
