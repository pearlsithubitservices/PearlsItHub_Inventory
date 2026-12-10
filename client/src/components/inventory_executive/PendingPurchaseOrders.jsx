
import { useEffect, useState } from "react";
import {
  ShoppingCart,
  CalendarDays,
  Building2,
  RefreshCw,
  Package,
} from "lucide-react";

import { inventoryExecutiveApi } from "../../api/inventoryExecutiveApi";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Pending":
      return "bg-amber-50 text-amber-700";

    case "Approved":
      return "bg-blue-50 text-blue-700";

    case "Ordered":
      return "bg-indigo-50 text-indigo-700";

    case "Partially_Received":
      return "bg-orange-50 text-orange-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
};

export default function PendingPurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await inventoryExecutiveApi.getPurchaseOrders({
          page: 1,
          limit: 100,
        });

      const allOrders = response.data?.purchases || [];

      const activeOrders = allOrders.filter((order) =>
        ["Pending", "Approved", "Ordered", "Partially_Received"].includes(
          order.status
        )
      );

      setOrders(activeOrders.slice(0, 6));
    } catch (err) {
      console.error("Purchase orders error:", err);
      setError("Unable to load purchase orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchaseOrders();
  }, []);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingCart size={19} className="text-blue-600" />

            <h2 className="text-base font-bold text-slate-800">
              Pending Purchase Orders
            </h2>
          </div>

          <p className="text-xs text-slate-500 mt-1">
            Purchase orders awaiting completion
          </p>
        </div>

        <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1.5 text-xs font-bold">
          {orders.length} Orders
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Loading purchase orders...
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <p className="text-sm text-red-500">{error}</p>

          <button
            onClick={fetchPurchaseOrders}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 text-center">
          <Package size={30} className="mx-auto text-emerald-500" />

          <p className="text-sm font-semibold text-slate-700 mt-2">
            No pending purchase orders
          </p>

          <p className="text-xs text-slate-400 mt-1">
            All purchase orders are up to date.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">

          {orders.map((order) => {
            const totalQuantity = (order.items || []).reduce(
              (sum, item) => sum + Number(item.quantity || 0),
              0
            );

            const receivedQuantity = (order.items || []).reduce(
              (sum, item) => sum + Number(item.receivedQuantity || 0),
              0
            );

            return (
              <div
                key={order._id}
                className="p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">

                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {order.purchaseOrderNumber}
                    </h3>

                    <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                      <Building2 size={13} />
                      {order.supplier?.name || "Supplier not available"}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(order.status)}`}
                  >
                    {order.status?.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">

                  <div>
                    <p className="text-xs text-slate-400">
                      Order Value
                    </p>

                    <p className="text-sm font-bold text-slate-800 mt-1">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Items Quantity
                    </p>

                    <p className="text-sm font-bold text-slate-800 mt-1">
                      {receivedQuantity} / {totalQuantity} received
                    </p>
                  </div>

                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">

                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarDays size={13} />
                    {formatDate(order.orderDate)}
                  </div>

                  <span className="text-xs text-slate-500">
                    {order.warehouse?.name || "Warehouse not assigned"}
                  </span>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Footer */}
      {!loading && !error && orders.length > 0 && (
        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            Showing active purchase orders.
          </p>
        </div>
      )}

    </div>
  );
}
