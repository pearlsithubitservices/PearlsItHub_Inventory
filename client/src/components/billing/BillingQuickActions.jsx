
import {
  PlusCircle,
  ScanLine,
  Package,
  FileText,
  UserPlus,
  Zap,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const actions = [
  {
    title: "New Bill (POS)",
    subtitle: "Create Invoice",
    icon: PlusCircle,
    path: "/billing/new",
    primary: true,
  },
  {
    title: "Scan & Bill",
    subtitle: "Barcode Billing",
    icon: ScanLine,
    path: "/billing/scan",
  },
  {
    title: "Product Lookup",
    subtitle: "Check Stock",
    icon: Package,
    path: "/products",
  },
  {
    title: "View Bills",
    subtitle: "Invoices & Status",
    icon: FileText,
    path: "/billing/bills",
  },
  {
    title: "Add Customer",
    subtitle: "Create New Customer",
    icon: UserPlus,
    path: "/billing/customers",
  },
  {
  title: "Payments",
  description: "Manage payment transactions",
  icon: Wallet,
  path: "/billing/payments", 
 }
];

export default function BillingQuickActions() {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Zap size={22} className="text-orange-500" />

        <h3 className="text-lg font-bold text-slate-900">
          Quick Actions
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              onClick={() => navigate(action.path)}
              className={`flex min-h-[105px] flex-col items-center justify-center rounded-xl p-4 text-center transition hover:-translate-y-1 hover:shadow-md ${
                action.primary
                  ? "bg-gradient-to-br from-violet-700 to-purple-600 text-white"
                  : "bg-violet-50 text-violet-800 hover:bg-violet-100"
              }`}
            >
              <Icon size={28} className="mb-2" />

              <span className="text-sm font-bold">
                {action.title}
              </span>

              <span
                className={`mt-1 text-xs ${
                  action.primary
                    ? "text-violet-100"
                    : "text-slate-500"
                }`}
              >
                {action.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
