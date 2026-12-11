

import { useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  ShoppingCart,
  Layers,
  RotateCcw,
  ChevronRight,
} from "lucide-react";

const requests = [
  {
    label: "Purchase Order Approval",
    count: 3,
    icon: ShoppingCart,
    color: "text-emerald-600",
    path: "/purchase-orders",
  },
  {
    label: "Stock Adjustment Approval",
    count: 2,
    icon: Layers,
    color: "text-violet-600",
    path: "/inventory-maintenance",
  },
  {
    label: "Return Requests",
    count: 1,
    icon: RotateCcw,
    color: "text-amber-600",
    path: "/customer-return/new",
  },
];

export default function ApprovalsRequests() {
  const navigate = useNavigate();

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <ClipboardCheck size={20} className="text-violet-700" />
        <h3 className="font-extrabold text-slate-900">
          Approvals &amp; Requests
        </h3>
      </div>

      <div className="divide-y divide-slate-100">
        {requests.map(({ label, count, icon: Icon, color, path }) => (
          <button
            key={label}
            onClick={() => navigate(path)}
            className="flex w-full items-center gap-3 py-3 text-left transition hover:bg-slate-50"
          >
            <Icon size={20} className={color} />

            <span className="flex-1 text-sm font-medium text-slate-700">
              {label}
            </span>

            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-600">
              {count}
            </span>

            <ChevronRight size={17} className="text-slate-500" />
          </button>
        ))}
      </div>
    </section>
  );
}
