import { ArrowRight, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  const value = new Date(date);
  return Number.isNaN(value.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(value);
};

const formatStatus = (status) => {
  if (status === "Delivered" || status === "Confirmed") {
    return "bg-emerald-100 text-emerald-800";
  }
  if (status === "Cancelled") return "bg-red-100 text-red-800";
  if (status === "Pending") return "bg-amber-100 text-amber-800";
  return "bg-slate-100 text-slate-700";
};

export default function RecentBillsTable({ bills }) {
  const navigate = useNavigate();

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="text-violet-600" size={22} />
          <div>
            <h3 className="text-lg font-bold text-slate-900">Recent Bills</h3>
            <p className="text-xs text-slate-500">Most recent bills in the selected period (up to 10)</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900"
        >
          View All <ArrowRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-600">
              <th className="rounded-l-lg px-3 py-3">Invoice No.</th>
              <th className="px-3 py-3">Date</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Items</th>
              <th className="px-3 py-3">Subtotal</th>
              <th className="px-3 py-3">Tax</th>
              <th className="px-3 py-3">Discount</th>
              <th className="px-3 py-3">Total</th>
              <th className="px-3 py-3">Payment</th>
              <th className="rounded-r-lg px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => (
              <tr key={bill._id} className="border-b border-slate-100 last:border-0 align-top">
                <td className="px-3 py-3 font-semibold text-violet-700">
                  <button type="button" onClick={() => navigate("/orders")} className="hover:underline">
                    {bill.orderNumber || "Invoice"}
                  </button>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-600">{formatDate(bill.createdAt)}</td>
                <td className="px-3 py-3 text-slate-700">
                  <p className="font-semibold">{bill.customer?.name || "Customer unavailable"}</p>
                  {bill.customer?.phone && <p className="text-xs text-slate-500">{bill.customer.phone}</p>}
                  {bill.customer?.email && <p className="text-xs text-slate-500">{bill.customer.email}</p>}
                </td>
                <td className="max-w-64 px-3 py-3 text-slate-600">
                  {bill.items?.length ? (
                    <ul className="space-y-1">
                      {bill.items.map((item, index) => (
                        <li key={`${bill._id}-${index}`}>
                          <span className="font-medium text-slate-800">{item.name || "Item"}</span>
                          <span className="block text-xs">
                            {item.quantity} × {formatCurrency(item.price)} = {
                              formatCurrency(item.total ?? Number(item.quantity || 0) * Number(item.price || 0))
                            }
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : "No item details"}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-700">{formatCurrency(bill.subtotal)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-700">{formatCurrency(bill.tax)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-slate-700">{formatCurrency(bill.discount)}</td>
                <td className="whitespace-nowrap px-3 py-3 font-bold text-slate-900">{formatCurrency(bill.total)}</td>
                <td className="px-3 py-3 text-slate-600">{bill.paymentMethod?.replace("_", " ") || "-"}</td>
                <td className="px-3 py-3">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${formatStatus(bill.status)}`}>
                    {bill.status || "Unknown"}
                  </span>
                </td>
              </tr>
            ))}
            {bills.length === 0 && (
              <tr>
                <td colSpan="10" className="px-3 py-8 text-center text-sm text-slate-500">
                  No bills are recorded for this period. Billing totals above reflect the connected database.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
