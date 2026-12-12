
import { useNavigate } from "react-router-dom";
import {
  PlusCircle,
  LogOut,
  Box,
  ArrowLeftRight,
  Search,
  ClipboardList,
  Zap,
} from "lucide-react";

const actions = [
  {
    id: "stock-in",
    title: "Stock In (GRN)",
    subtitle: "Receive Purchase",
    icon: PlusCircle,
    path: "/stock-in/new",
  },
  {
    id: "stock-out",
    title: "Stock Out",
    subtitle: "Issue / Dispatch",
    icon: LogOut,
    path: "/stock-out/new",
  },
  {
    id: "stock-count",
    title: "Stock Count",
    subtitle: "Physical Verification",
    icon: Box,
    path: "/inventory-maintenance/stock-count",
  },
  {
    id: "stock-adjustment",
    title: "Stock Adjustment",
    subtitle: "Add / Reduce Stock",
    icon: ArrowLeftRight,
    path: "/inventory-maintenance?tab=adjustments",
  },
  {
    id: "product-lookup",
    title: "Product Lookup",
    subtitle: "Check Stock",
    icon: Search,
    path: "/products",
  },
  {
    id: "reorder-request",
    title: "Reorder Request",
    subtitle: "Raise Request",
    icon: ClipboardList,
    path: "/purchase-orders",
  },
];

const InventoryQuickActions = () => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <Zap size={22} className="text-amber-500" />
        <h2 className="text-base font-bold text-slate-900">
          Quick Actions
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => navigate(action.path)}
              className={`flex min-h-[100px] flex-col items-center justify-center rounded-xl px-2 py-3 text-center transition duration-200 hover:-translate-y-1 hover:shadow-md ${
                index === 0
                  ? "bg-violet-700 text-white hover:bg-violet-800"
                  : "bg-violet-50 text-violet-700 hover:bg-violet-100"
              }`}
            >
              <Icon
                size={29}
                strokeWidth={1.8}
                className={`mb-2 ${
                  index === 0 ? "text-white" : "text-violet-700"
                }`}
              />

              <span
                className={`text-sm font-bold ${
                  index === 0 ? "text-white" : "text-slate-900"
                }`}
              >
                {action.title}
              </span>

              <span
                className={`mt-1 text-xs ${
                  index === 0 ? "text-violet-100" : "text-slate-600"
                }`}
              >
                {action.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default InventoryQuickActions;
