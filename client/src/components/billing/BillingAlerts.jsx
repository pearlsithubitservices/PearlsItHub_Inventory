
import { AlertTriangle, CreditCard, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

const alerts = [
  {
    title: "Low Stock Items",
    description: "5 Items",
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
    path: "/stock",
  },
  {
    title: "Pending Payments",
    description: "2 Bills – ₹6,320",
    icon: CreditCard,
    color: "text-orange-600",
    bg: "bg-orange-50",
    path: "/billing/payments",
  },
  {
    title: "Return Requests",
    description: "1 Request",
    icon: RotateCcw,
    color: "text-violet-600",
    bg: "bg-violet-50",
    path: "/billing/returns",
  },
];

export default function BillingAlerts() {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle size={22} className="text-orange-500" />
        <h3 className="text-lg font-bold text-slate-900">
          Stock & Order Alerts
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {alerts.map((alert) => {
          const Icon = alert.icon;

          return (
            <button
              key={alert.title}
              onClick={() => navigate(alert.path)}
              className={`flex items-center gap-3 rounded-xl p-3 text-left transition hover:brightness-95 ${alert.bg}`}
            >
              <Icon size={27} className={alert.color} />

              <div>
                <p className="text-sm font-bold text-slate-800">
                  {alert.title}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {alert.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
