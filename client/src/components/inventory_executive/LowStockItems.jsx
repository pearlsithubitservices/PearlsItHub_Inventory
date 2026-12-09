
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Package,
  RefreshCw,
} from "lucide-react";

import { inventoryExecutiveApi } from "../../api/inventoryExecutiveApi";

export default function LowStockItems() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLowStockItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await inventoryExecutiveApi.getLowStockItems();

      setProducts(response.data?.products || []);
    } catch (err) {
      console.error("Low stock items error:", err);
      setError("Unable to load low stock products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStockItems();
  }, []);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle size={19} className="text-amber-500" />

            <h2 className="text-base font-bold text-slate-800">
              Low Stock Items
            </h2>
          </div>

          <p className="text-xs text-slate-500 mt-1">
            Products requiring stock replenishment
          </p>
        </div>

        <span className="rounded-full bg-amber-50 text-amber-700 px-3 py-1.5 text-xs font-bold">
          {products.length} Items
        </span>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Loading low stock products...
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <p className="text-sm text-red-500">{error}</p>

          <button
            onClick={fetchLowStockItems}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="p-8 text-center">
          <Package size={30} className="mx-auto text-emerald-500" />

          <p className="text-sm font-semibold text-slate-700 mt-2">
            All products are sufficiently stocked!
          </p>

          <p className="text-xs text-slate-400 mt-1">
            No low stock items found.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">

          {products.map((product) => {
            const currentStock = Number(product.currentStock || 0);
            const reorderLevel = Number(product.reorderLevel || 0);

            const percentage =
              reorderLevel > 0
                ? Math.min((currentStock / reorderLevel) * 100, 100)
                : 0;

            const outOfStock = currentStock === 0;

            return (
              <div
                key={product._id}
                className="p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">

                  {/* Product Details */}
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-800 truncate">
                      {product.name}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      SKU: {product.sku || "-"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      Supplier: {product.supplier?.name || "Not assigned"}
                    </p>
                  </div>

                  {/* Stock Status */}
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      outOfStock
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {outOfStock ? "Out of Stock" : "Low Stock"}
                  </span>
                </div>

                {/* Stock Quantity */}
                <div className="mt-4">

                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-slate-500">
                      Available Stock
                    </span>

                    <span className="font-bold text-slate-800">
                      {currentStock} / {reorderLevel}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        outOfStock ? "bg-red-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="flex justify-between mt-2 text-xs">
                    <span className="text-slate-400">
                      Reorder Level: {reorderLevel}
                    </span>

                    <span
                      className={`font-semibold ${
                        outOfStock ? "text-red-600" : "text-amber-600"
                      }`}
                    >
                      {outOfStock
                        ? "Immediate Reorder"
                        : "Reorder Required"}
                    </span>
                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* Footer */}
      {!loading && !error && products.length > 0 && (
        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-400">
            Showing products at or below their reorder level.
          </p>
        </div>
      )}

    </div>
  );
}
