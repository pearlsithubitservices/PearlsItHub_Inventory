
import { useMemo, useState } from "react";
import {
  Search,
  CreditCard,
  Banknote,
  Smartphone,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  Building2,
} from "lucide-react";

const initialPayments = [
  { id: "PAY-2026-001", bill: "BILL-2026-001", customer: "Arun Kumar", date: "10 Dec 2026", method: "UPI", amount: 4250, status: "Completed" },
  { id: "PAY-2026-002", bill: "BILL-2026-002", customer: "Priya Sharma", date: "10 Dec 2026", method: "Cash", amount: 7800, status: "Completed" },
  { id: "PAY-2026-003", bill: "BILL-2026-003", customer: "Rahul Kumar", date: "09 Dec 2026", method: "Card", amount: 1850, status: "Pending" },
  { id: "PAY-2026-004", bill: "BILL-2026-004", customer: "Sneha R", date: "09 Dec 2026", method: "UPI", amount: 5600, status: "Completed" },
  { id: "PAY-2026-005", bill: "BILL-2026-005", customer: "Vijay Kumar", date: "08 Dec 2026", method: "Cash", amount: 950, status: "Failed" },
  { id: "PAY-2026-006", bill: "BILL-2026-006", customer: "Meena Devi", date: "08 Dec 2026", method: "Card", amount: 9200, status: "Completed" },
  { id: "PAY-2026-007", bill: "BILL-2026-007", customer: "Karthik S", date: "08 Dec 2026", method: "Bank Transfer", amount: 3500, status: "Completed" },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const statusStyles = {
  Completed: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Failed: "bg-red-100 text-red-700",
};

const getMethodIcon = (method) => {
  switch (method) {
    case "UPI": return <Smartphone size={18} />;
    case "Card": return <CreditCard size={18} />;
    case "Cash": return <Banknote size={18} />;
    case "Bank Transfer": return <Building2 size={18} />;
    default: return <Wallet size={18} />;
  }
};

export default function Payments() {
  const [payments] = useState(initialPayments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [selectedPayment, setSelectedPayment] = useState(null);

  const completedPayments = payments.filter(
    (payment) => payment.status === "Completed"
  );

  const totalCollected = completedPayments.reduce(
    (sum, payment) => sum + payment.amount, 0
  );

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        payment.id.toLowerCase().includes(search.toLowerCase()) ||
        payment.bill.toLowerCase().includes(search.toLowerCase()) ||
        payment.customer.toLowerCase().includes(search.toLowerCase());

      return (
        matchesSearch &&
        (statusFilter === "All" || payment.status === statusFilter) &&
        (methodFilter === "All" || payment.method === methodFilter)
      );
    });
  }, [payments, search, statusFilter, methodFilter]);

  const selectMethod = (method) => {
    setMethodFilter((current) => current === method ? "All" : method);
    setSelectedPayment(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Payments</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track payment transactions and collection status.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Transactions" value={payments.length}
          icon={<Wallet size={21} />} color="blue" />

        <SummaryCard title="Total Collected" value={formatCurrency(totalCollected)}
          icon={<CheckCircle2 size={21} />} color="green" />

        <SummaryCard title="Pending Payments" value={formatCurrency(pendingAmount)}
          icon={<Clock size={21} />} color="orange" />

        <SummaryCard title="Failed Payments"
          value={payments.filter((p) => p.status === "Failed").length}
          icon={<XCircle size={21} />} color="red" />
      </div>

      {/* Payment Method Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Cash", "UPI", "Card", "Bank Transfer"].map((method) => {
          const amount = completedPayments
            .filter((payment) => payment.method === method)
            .reduce((sum, payment) => sum + payment.amount, 0);

          const active = methodFilter === method;

          return (
            <button
              type="button"
              key={method}
              onClick={() => selectMethod(method)}
              className={`rounded-xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                active
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : "border-slate-200 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {method} Collection
                </p>
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                  {getMethodIcon(method)}
                </div>
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-800">
                {formatCurrency(amount)}
              </h3>
              <p className="mt-2 text-xs text-blue-600">
                {active ? "Showing this method · Click to clear" : "Click to view transactions"}
              </p>
            </button>
          );
        })}
      </div>

      {/* Transactions and Details */}
      <div className={`grid grid-cols-1 items-start gap-5 ${selectedPayment ? "xl:grid-cols-[minmax(0,1fr)_360px]" : "grid-cols-1"}`}>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4 md:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-800">
                {methodFilter === "All" ? "Payment Transactions" : `${methodFilter} Transactions`}
              </h2>
              {methodFilter !== "All" && (
                <button
                  onClick={() => setMethodFilter("All")}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Clear method filter
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search payment, bill or customer..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Payment ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.length ? filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    onClick={() => setSelectedPayment(payment)}
                    className={`cursor-pointer transition hover:bg-blue-50 ${
                      selectedPayment?.id === payment.id ? "bg-blue-50" : ""
                    }`}
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-blue-600">{payment.id}</td>
                    <td className="px-5 py-4 text-sm font-medium text-slate-800">{payment.customer}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        {getMethodIcon(payment.method)} {payment.method}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-800">{formatCurrency(payment.amount)}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[payment.status]}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPayment(payment);
                        }}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-100"
                        title="View Payment"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-500">
                      No payment transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">
              Showing {filteredPayments.length} of {payments.length} transactions
            </p>
          </div>
        </div>

        {/* Right Side Payment Details */}
        {selectedPayment && (
          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-6">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="font-bold text-slate-800">Payment Details</h2>
                <p className="mt-1 text-xs text-slate-500">{selectedPayment.id}</p>
              </div>
              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close payment details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-5 rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-medium text-blue-600">Payment Amount</p>
                <p className="mt-2 text-2xl font-bold text-slate-800">
                  {formatCurrency(selectedPayment.amount)}
                </p>
                <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedPayment.status]}`}>
                  {selectedPayment.status}
                </span>
              </div>

              <div className="mb-5 flex items-center gap-3 rounded-lg border border-slate-100 p-3">
                <div className="rounded-lg bg-slate-100 p-3 text-slate-700">
                  {getMethodIcon(selectedPayment.method)}
                </div>
                <div>
                  <p className="text-xs text-slate-500">Payment Method</p>
                  <p className="font-semibold text-slate-800">{selectedPayment.method}</p>
                </div>
              </div>

              <div className="space-y-4">
                <DetailRow label="Payment ID" value={selectedPayment.id} />
                <DetailRow label="Bill Number" value={selectedPayment.bill} />
                <DetailRow label="Customer" value={selectedPayment.customer} />
                <DetailRow label="Date" value={selectedPayment.date} />
                <DetailRow label="Payment Method" value={selectedPayment.method} />
                <DetailRow label="Amount" value={formatCurrency(selectedPayment.amount)} />
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Close Details
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${colors[color]}`}>{icon}</div>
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
