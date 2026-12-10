
import { useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState("30");

  const dateLabels = {
    "7": "Last 7 Days",
    "30": "Last 30 Days",
    "90": "Last 90 Days",
  };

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
                Welcome Executive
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
              onClick={() => navigate("/billing/new")}
              className="flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800"
            >
              <ShoppingCart size={18} />
              New Bill (POS)
            </button>
          </div>
        </section>

        {/* Sales Statistics */}
        <section>
          <BillingStatCards />
        </section>

        {/* Bills, Payments and Tasks */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-6">
            <RecentBillsTable />
          </div>

          <div className="xl:col-span-3">
            <PaymentSummary />
          </div>

          <div className="xl:col-span-3">
            <TodayTasks />
          </div>
        </section>

        {/* Daily Target and Alerts */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <DailyTarget />
          </div>

          <div className="xl:col-span-7">
            <BillingAlerts />
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <BillingQuickActions />
        </section>

      </main>
    </div>
  );
}
