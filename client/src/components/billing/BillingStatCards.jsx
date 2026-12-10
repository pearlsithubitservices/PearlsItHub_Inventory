
import {
  Coins,
  FileText,
  Users,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Today's Sales",
    value: "₹46,320",
    change: "+12.5%",
    icon: Coins,
    color: "violet",
    bg: "bg-violet-100",
    text: "text-violet-600",
  },
  {
    title: "Bills Created",
    value: "28",
    change: "+7",
    icon: FileText,
    color: "blue",
    bg: "bg-blue-100",
    text: "text-blue-600",
  },
  {
    title: "Customers Served",
    value: "24",
    change: "+5",
    icon: Users,
    color: "green",
    bg: "bg-green-100",
    text: "text-green-600",
  },
  {
    title: "Items Sold",
    value: "142",
    change: "+9.2%",
    icon: ShoppingBag,
    color: "orange",
    bg: "bg-orange-100",
    text: "text-orange-600",
  },
];

export default function BillingStatCards() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bg}`}>
                <Icon size={25} className={item.text} />
              </div>

              <span className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-600">
                <TrendingUp size={13} />
                {item.change}
              </span>
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              {item.title}
            </p>

            <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
              {item.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}
