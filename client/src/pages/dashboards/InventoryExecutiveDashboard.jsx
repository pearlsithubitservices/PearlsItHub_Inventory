
import { useState } from "react";
import {
  Search,
  Box,
  CalendarDays,
  ChevronDown,
  Plus,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import InventoryStatCards from "../../components/inventory_executive/InventoryStatCards";
import RecentStockMovements from "../../components/inventory_executive/RecentStockMovements";
import LowStockItems from "../../components/inventory_executive/LowStockItems";
import PendingPurchaseOrders from "../../components/inventory_executive/PendingPurchaseOrders";
import AssignedTasks from "../../components/inventory_executive/AssignedTasks";
import InventoryQuickActions from "../../components/inventory_executive/InventoryQuickActions";

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const InventoryExecutiveDashboard = ({
  onAction,
  onViewAll,
}) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [movementType, setMovementType] = useState("");

  // Date filter states
  const [datePreset, setDatePreset] = useState("30");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const navigate = useNavigate();

  const handleAction = (action) => {
    onAction?.(action);
  };

  const handleViewAll = (section) => {
    onViewAll?.(section);
  };

  // Calculate selected date range
  const today = new Date();
  const calculatedDateTo = getDateKey(today);

  let calculatedDateFrom = "";

  if (datePreset === "7") {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    calculatedDateFrom = getDateKey(startDate);
  } else if (datePreset === "30") {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 29);
    calculatedDateFrom = getDateKey(startDate);
  } else if (datePreset === "90") {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 89);
    calculatedDateFrom = getDateKey(startDate);
  }

  const activeDateFrom =
    datePreset === "custom" ? dateFrom : calculatedDateFrom;

  const activeDateTo =
    datePreset === "custom" ? dateTo : calculatedDateTo;

  const dateLabel =
    datePreset === "7"
      ? "Last 7 Days"
      : datePreset === "30"
      ? "Last 30 Days"
      : datePreset === "90"
      ? "Last 90 Days"
      : "Custom Date";

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-[1600px] space-y-5 p-4 md:p-6">

        {/* Dashboard heading and search */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
              <Box size={25} className="text-violet-700" />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Inventory Overview
              </h2>

              <p className="text-xs text-slate-500">
                Welcome, {user?.name || "Inventory Executive"}
              </p>
            </div>
          </div>

          {/* Search products */}
          <div className="sticky top-2 z-20 ml-auto flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm sm:w-[260px]">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search products..."
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </section>

        {/* Date filter and Stock In */}
        <section className="flex flex-wrap items-center justify-end gap-3">

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <CalendarDays
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={datePreset}
                onChange={(event) => setDatePreset(event.target.value)}
                className="cursor-pointer appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-9 text-sm font-semibold text-slate-700 shadow-sm outline-none hover:bg-slate-50 focus:border-violet-500"
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
                <option value="custom">Custom Date</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
            </div>

            {/* Custom date selection */}
            {datePreset === "custom" && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || calculatedDateTo}
                  onChange={(event) => setDateFrom(event.target.value)}
                  aria-label="From date"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-500"
                />

                <span className="text-xs text-slate-500">to</span>

                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  max={calculatedDateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  aria-label="To date"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-500"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate("/stock-in/new")}
            className="flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800"
          >
            <Plus size={19} />
            Stock In (GRN)
          </button>
        </section>

        {/* Inventory Summary */}
        <section>
          <InventoryStatCards
            activeFilter={movementType}
            onCardClick={setMovementType}
            dateFrom={activeDateFrom}
            dateTo={activeDateTo}
          />
        </section>

        {/* Stock Movements and Low Stock */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <RecentStockMovements
            searchTerm={searchTerm}
            movementType={movementType}
            dateFrom={activeDateFrom}
            dateTo={activeDateTo}
            onViewAll={() => handleViewAll("stock-movements")}
          />

          <LowStockItems
            onViewAll={() => handleViewAll("low-stock")}
          />
        </section>

        {/* Purchase Orders and Tasks */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <PendingPurchaseOrders
            onViewAll={() => handleViewAll("purchase-orders")}
          />

          <AssignedTasks
            onViewAll={() => handleViewAll("assigned-tasks")}
          />
        </section>

        {/* Quick Actions */}
        <section>
          <InventoryQuickActions onAction={handleAction} />
        </section>

      </main>
    </div>
  );
};

export default InventoryExecutiveDashboard;
