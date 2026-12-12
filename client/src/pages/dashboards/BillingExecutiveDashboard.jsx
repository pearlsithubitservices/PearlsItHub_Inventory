
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dashboardAPI } from "../../api";
import {
  ShoppingCart,
  CalendarDays,
  ChevronDown,
} from "lucide-react";

import BillingStatCards from "../../components/billing/BillingStatCards";
import RecentBillsTable from "../../components/billing/RecentBillsTable";
import PaymentSummary from "../../components/billing/PaymentSummary";
import TodayTasks from "../../components/billing/TodayTasks";
import DailyTarget from "../../components/billing/DailyTarget";
import BillingAlerts from "../../components/billing/BillingAlerts";
import BillingQuickActions from "../../components/billing/BillingQuickActions";

export default function BillingExecutiveDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState("30");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setDashboard(null);
    setError("");

    dashboardAPI.getBillingSummary({ days: dateRange })
      .then(({ data }) => {
        if (!data?.success || !data.data) {
          if (active) {
            setError(data?.message || "The billing service returned an invalid response.");
          }
          return;
        }
        if (active) setDashboard(data.data);
      })
      .catch((requestError) => {
        if (active) {
          const status = requestError.response?.status;
          if (status === 403) {
            setError("Your account does not have permission to view billing dashboard data.");
          } else if (!requestError.response) {
            setError("Cannot reach the billing service. Make sure the backend is running, then try again.");
          } else {
            setError(
              requestError.response?.data?.message ||
                requestError.message ||
                "Unable to load billing data. Please try again.",
            );
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dateRange, retryCount]);

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-[1600px] space-y-5 p-4 md:p-6">

        {/* Dashboard Header */}
        <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100">
              <ShoppingCart size={26} className="text-violet-700" />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Billing Overview
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Welcome, {user?.name || "Billing Executive"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <CalendarDays
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm font-semibold text-slate-700 outline-none focus:border-violet-500"
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            <button
              onClick={() => navigate("/orders")}
              className="flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800"
            >
              <ShoppingCart size={18} />
              New Bill
            </button>
          </div>
        </section>

        {loading && (
          <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            Loading billing data...
          </p>
        )}
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="rounded-lg border border-red-300 bg-white px-4 py-2 font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}
        {dashboard && !loading && !error && (
          <>
            <section>
              <BillingStatCards stats={dashboard.stats} />
            </section>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <RecentBillsTable bills={dashboard.recentBills} />
              </div>
              <div className="xl:col-span-3">
                <PaymentSummary payments={dashboard.payments} />
              </div>
              <div className="xl:col-span-3">
                <TodayTasks orderQueue={dashboard.orderQueue} />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <DailyTarget today={dashboard.today} />
              </div>
              <div className="xl:col-span-7">
                <BillingAlerts
                  inventoryAlerts={dashboard.inventoryAlerts}
                  orderQueue={dashboard.orderQueue}
                />
              </div>
            </section>
          </>
        )}

        {/* Quick Actions */}
        <section>
          <BillingQuickActions />
        </section>

      </main>
    </div>
  );
}
