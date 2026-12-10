
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  RotateCcw,
  Package,
  CalendarDays,
  IndianRupee,
  Eye,
  X,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

const initialReturns = [
  {
    id: "RET-2026-001",
    bill: "BILL-2026-001",
    customer: "Arun Kumar",
    product: "Rice 5kg",
    quantity: 1,
    amount: 850,
    date: "10 Dec 2026",
    reason: "Damaged product",
    status: "Approved",
  },
  {
    id: "RET-2026-002",
    bill: "BILL-2026-002",
    customer: "Priya Sharma",
    product: "Milk 1L",
    quantity: 2,
    amount: 120,
    date: "10 Dec 2026",
    reason: "Wrong product",
    status: "Pending",
  },
  {
    id: "RET-2026-003",
    bill: "BILL-2026-004",
    customer: "Sneha R",
    product: "Sunflower Oil 1L",
    quantity: 1,
    amount: 180,
    date: "09 Dec 2026",
    reason: "Customer request",
    status: "Approved",
  },
  {
    id: "RET-2026-004",
    bill: "BILL-2026-005",
    customer: "Vijay Kumar",
    product: "Sugar 1kg",
    quantity: 2,
    amount: 90,
    date: "08 Dec 2026",
    reason: "Damaged product",
    status: "Rejected",
  },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const statusStyles = {
  Approved: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function Returns() {
  const [returns, setReturns] = useState(initialReturns);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);

  const [form, setForm] = useState({
    bill: "",
    customer: "",
    product: "",
    quantity: 1,
    amount: "",
    reason: "Damaged product",
  });

  const filteredReturns = useMemo(() => {
    return returns.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.bill.toLowerCase().includes(search.toLowerCase()) ||
        item.customer.toLowerCase().includes(search.toLowerCase()) ||
        item.product.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [returns, search, statusFilter]);

  const approvedReturns = returns.filter(
    (item) => item.status === "Approved"
  );

  const approvedAmount = approvedReturns.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const handleCreateReturn = (e) => {
    e.preventDefault();

    if (
      !form.bill.trim() ||
      !form.customer.trim() ||
      !form.product.trim() ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      Number(form.quantity) <= 0
    ) {
      alert("Please enter valid return details.");
      return;
    }

    const newReturn = {
      id: `RET-2026-${String(returns.length + 1).padStart(3, "0")}`,
      bill: form.bill.trim(),
      customer: form.customer.trim(),
      product: form.product.trim(),
      quantity: Number(form.quantity),
      amount: Number(form.amount),
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      reason: form.reason,
      status: "Pending",
    };

    setReturns((previous) => [newReturn, ...previous]);
    setForm({
      bill: "",
      customer: "",
      product: "",
      quantity: 1,
      amount: "",
      reason: "Damaged product",
    });
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Sales Returns
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage customer product returns and refund requests.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Return
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Returns"
          value={returns.length}
          icon={<RotateCcw size={21} />}
          color="blue"
        />

        <SummaryCard
          title="Approved Returns"
          value={approvedReturns.length}
          icon={<CheckCircle2 size={21} />}
          color="green"
        />

        <SummaryCard
          title="Pending Requests"
          value={returns.filter((r) => r.status === "Pending").length}
          icon={<Clock size={21} />}
          color="orange"
        />

        <SummaryCard
          title="Approved Refund Value"
          value={formatCurrency(approvedAmount)}
          icon={<IndianRupee size={21} />}
          color="purple"
        />
      </div>

      {/* Returns Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4 md:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Package size={19} className="text-blue-600" />
            <h2 className="font-semibold text-slate-800">
              Return Requests
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              {filteredReturns.length} records
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search return, bill, customer or product..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Return ID</th>
                <th className="px-5 py-4">Bill Number</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Refund Amount</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredReturns.length > 0 ? (
                filteredReturns.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-blue-600">
                      {item.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.bill}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-800">
                      {item.customer}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.product}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.quantity}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                      {formatCurrency(item.amount)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => setSelectedReturn(item)}
                        title="View Return"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="9"
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No return requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-sm text-slate-500">
            Showing {filteredReturns.length} of {returns.length} return requests
          </p>
        </div>
      </div>

      {/* Create Return Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Create Return Request
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Bill Number *
                </label>
                <input
                  required
                  value={form.bill}
                  onChange={(e) =>
                    setForm({ ...form, bill: e.target.value })
                  }
                  placeholder="Enter bill number"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Customer Name *
                </label>
                <input
                  required
                  value={form.customer}
                  onChange={(e) =>
                    setForm({ ...form, customer: e.target.value })
                  }
                  placeholder="Enter customer name"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Product Name *
                </label>
                <input
                  required
                  value={form.product}
                  onChange={(e) =>
                    setForm({ ...form, product: e.target.value })
                  }
                  placeholder="Enter product name"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Quantity *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Refund Amount (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Return Reason
                </label>
                <select
                  value={form.reason}
                  onChange={(e) =>
                    setForm({ ...form, reason: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option>Damaged product</option>
                  <option>Wrong product</option>
                  <option>Customer request</option>
                  <option>Expired product</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Submit Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Details Modal */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Return Details
              </h2>
              <button
                onClick={() => setSelectedReturn(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <DetailRow label="Return ID" value={selectedReturn.id} />
              <DetailRow label="Bill Number" value={selectedReturn.bill} />
              <DetailRow label="Customer" value={selectedReturn.customer} />
              <DetailRow label="Product" value={selectedReturn.product} />
              <DetailRow label="Quantity" value={selectedReturn.quantity} />
              <DetailRow
                label="Refund Amount"
                value={formatCurrency(selectedReturn.amount)}
              />
              <DetailRow label="Date" value={selectedReturn.date} />
              <DetailRow label="Reason" value={selectedReturn.reason} />

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="text-sm text-slate-500">Status</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedReturn.status]}`}
                >
                  {selectedReturn.status}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedReturn(null)}
              className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value}</span>
    </div>
  );
}
