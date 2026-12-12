
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  History,
  RefreshCw,
} from "lucide-react";

import { inventoryExecutiveApi } from "../../api/inventoryExecutiveApi";

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatQuantity = (quantity) => {
  const value = Number(quantity || 0);
  return `${value > 0 ? "+" : ""}${value}`;
};

const getMovementType = (movement) =>
  String(movement.transactionType || "").trim().toLowerCase();

const isStockInMovement = (movement) => {
  const type = getMovementType(movement);

  return (
    type.includes("purchase") ||
    type.includes("return") ||
    type.includes("stock in") ||
    type.includes("stock-in") ||
    type.includes("grn")
  );
};

const getMovementStyle = (movement) => {
  const quantity = Number(movement.quantityChange || 0);

  if (quantity > 0) {
    return {
      label: movement.transactionType || "Stock In",
      icon: ArrowDownLeft,
      style: "bg-emerald-50 text-emerald-700",
      quantityStyle: "text-emerald-600",
    };
  }

  if (quantity < 0) {
    return {
      label: movement.transactionType || "Stock Out",
      icon: ArrowUpRight,
      style: "bg-rose-50 text-rose-700",
      quantityStyle: "text-rose-600",
    };
  }

  return {
    label: movement.transactionType || "Adjustment",
    icon: RefreshCw,
    style: "bg-amber-50 text-amber-700",
    quantityStyle: "text-slate-600",
  };
};

const toDateKey = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function RecentStockMovements({
  searchTerm = "",
  movementType = "",
  dateFrom = "",
  dateTo = "",
  onViewAll,
}) {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchMovements = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await inventoryExecutiveApi.getRecentStockHistory({
            startDate: dateFrom || undefined,
            endDate: dateTo || undefined,
          });

        if (!cancelled) {
          setMovements(response.data?.history || []);
        }
      } catch (err) {
        console.error("Stock history error:", err);

        if (!cancelled) {
          setError("Unable to load recent stock movements.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchMovements();

    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo]);

  const filteredMovements = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return movements.filter((movement) => {
      const productName = movement.product?.name || "";
      const sku = movement.product?.sku || "";
      const warehouse = movement.warehouse?.name || "";
      const transactionType = movement.transactionType || "";

      const matchesSearch =
        !query ||
        [productName, sku, warehouse, transactionType].some((value) =>
          String(value).toLowerCase().includes(query)
        );

      const matchesType =
        movementType !== "stock-in" ||
        isStockInMovement(movement);

      const movementDate = toDateKey(movement.createdAt);

      const matchesFrom =
        !dateFrom || (movementDate && movementDate >= dateFrom);

      const matchesTo =
        !dateTo || (movementDate && movementDate <= dateTo);

      return (
        matchesSearch &&
        matchesType &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [movements, searchTerm, movementType, dateFrom, dateTo]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <div className="flex items-center gap-2">
            <History size={19} className="text-blue-600" />

            <h2 className="text-base font-bold text-slate-800">
              Recent Stock Movements
            </h2>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Latest inventory transactions
          </p>
        </div>

        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          {filteredMovements.length} Records
        </span>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Loading stock movements...
        </div>
      ) : error ? (
        <div className="p-6 text-center text-sm text-red-500">
          {error}
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="p-8 text-center">
          <History size={30} className="mx-auto mb-3 text-slate-300" />

          <p className="text-sm font-semibold text-slate-700">
            No matching stock movements found.
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or date filters.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="bg-slate-50 text-xs text-slate-500">
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Quantity</th>
                <th className="px-5 py-3 font-semibold">Warehouse</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredMovements.map((movement, index) => {
                const details = getMovementStyle(movement);
                const Icon = details.icon;

                return (
                  <tr
                    key={movement._id || `${movement.createdAt}-${index}`}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {movement.product?.name || "Unknown Product"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {movement.product?.sku || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${details.style}`}
                      >
                        <Icon size={13} />
                        {details.label}
                      </span>
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-bold ${details.quantityStyle}`}
                    >
                      {formatQuantity(movement.quantityChange)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {movement.warehouse?.name || "-"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                      {formatDate(movement.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {filteredMovements.length} matching records.
        </p>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            View All
          </button>
        )}
      </div>
    </div>
  );
}
