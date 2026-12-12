
import { useEffect, useState } from "react";
import {
  Package,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import { inventoryExecutiveApi } from "../../api/inventoryExecutiveApi";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatCurrency = (value) =>
  `₹${formatNumber(value)}`;

export default function InventoryStatCards({
  onCardClick,
  activeFilter = "",
  dateFrom = "",
  dateTo = "",
}) {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    lowStock: 0,
    stockIn: 0,
    stockOut: 0,
    stockValue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          overviewResponse,
          movementResponse,
          valueResponse,
        ] = await Promise.all([
          inventoryExecutiveApi.getStockOverview(),
          inventoryExecutiveApi.getStockMovements({
            startDate: dateFrom || undefined,
            endDate: dateTo || undefined,
          }),
          inventoryExecutiveApi.getInventoryValue(),
        ]);

        if (cancelled) return;

        const overview = overviewResponse.data?.overview || {};
        const movements = movementResponse.data?.byTransactionType || [];
        const inventoryValue = valueResponse.data?.inventoryValue || {};

        let stockIn = 0;
        let stockOut = 0;

        movements.forEach((movement) => {
          const type = String(movement._id || "").toLowerCase();
          const quantity = Number(movement.totalQuantity || 0);

          if (["purchase", "return"].includes(type)) {
            stockIn += quantity;
          }

          if (["sale", "damage", "lost"].includes(type)) {
            stockOut += quantity;
          }
        });

        setStats({
          totalProducts: overview.totalProducts || 0,
          totalStock: overview.totalStock || 0,
          lowStock: overview.lowStockProducts || 0,
          stockIn,
          stockOut,
          stockValue: inventoryValue.totalSellingValue || 0,
        });
      } catch (err) {
        console.error("Inventory statistics error:", err);
        if (!cancelled) {
          setError("Unable to load inventory statistics.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo]);

  const cards = [
    {
      title: "Total Stock Value",
      value: formatCurrency(stats.stockValue),
      description: "Current stock selling value",
      icon: IndianRupee,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Products",
      value: formatNumber(stats.totalProducts),
      description: "Products registered",
      icon: Package,
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Low Stock Items",
      value: formatNumber(stats.lowStock),
      description: "At or below reorder level",
      icon: AlertTriangle,
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      title: "Stock In",
      value: formatNumber(stats.stockIn),
      description: "Purchase and return quantities",
      icon: TrendingUp,
      iconStyle: "bg-emerald-50 text-emerald-600",
      filter: "stock-in",
    },
    {
      title: "Stock Out",
      value: formatNumber(stats.stockOut),
      description: "Sales, damage and lost quantities",
      icon: TrendingDown,
      iconStyle: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">
          Inventory Overview
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Your current inventory performance
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          const isClickable = Boolean(card.filter && onCardClick);
          const isActive = activeFilter === card.filter;

          const cardContent = (
            <>
              <div className="mb-4 flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconStyle}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <p className="text-xs font-semibold text-slate-500">
                {card.title}
              </p>

              <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                {loading ? "..." : card.value}
              </h3>

              <p className="mt-2 text-[11px] text-slate-400">
                {card.description}
              </p>
            </>
          );

          return isClickable ? (
            <button
              key={card.title}
              type="button"
              onClick={() => onCardClick(isActive ? "" : card.filter)}
              aria-pressed={isActive}
              className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                isActive
                  ? "border-emerald-500 ring-2 ring-emerald-100"
                  : "border-slate-200"
              }`}
            >
              {cardContent}
            </button>
          ) : (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              {cardContent}
            </div>
          );
        })}
      </div>
    </div>
  );
}
