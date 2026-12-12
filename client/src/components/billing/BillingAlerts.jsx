import { AlertTriangle, PackageX, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BillingAlerts({ inventoryAlerts, orderQueue }) {
  const navigate = useNavigate();
  const alerts = [
    {
      title: "Low Stock Products",
      description: `${inventoryAlerts.lowStockProducts} products`,
      icon: AlertTriangle,
      color: "text-orange-600",
      bg: "bg-orange-50",
      path: "/products",
    },
    {
      title: "Out of Stock",
      description: `${inventoryAlerts.outOfStock} products`,
      icon: PackageX,
      color: "text-red-600",
      bg: "bg-red-50",
      path: "/products",
    },
    {
      title: "Pending Orders",
      description: `${orderQueue.pending} orders`,
      icon: ClipboardList,
      color: "text-violet-600",
      bg: "bg-violet-50",
      path: "/orders",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle size={22} className="text-orange-500" />
        <h3 className="text-lg font-bold text-slate-900">Inventory & Order Alerts</h3>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {alerts.map(({ title, description, icon: Icon, color, bg, path }) => (
          <button
            key={title}
            onClick={() => navigate(path)}
            className={`flex items-center gap-3 rounded-xl p-3 text-left transition hover:brightness-95 ${bg}`}
          >
            <Icon size={27} className={color} />
            <div>
              <p className="text-sm font-bold text-slate-800">{title}</p>
              <p className="mt-1 text-xs text-slate-600">{description}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
