
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Download,
  Calendar,
  FileText,
  Filter,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const STORAGE_KEY = "pearls_billing_bills";

const initialBills = [
  {
    id: "BILL-2026-001",
    customer: "Arun Kumar",
    phone: "9876543210",
    date: "10 Dec 2026",
    items: 3,
    amount: 4250,
    payment: "UPI",
    status: "Paid",
  },
  {
    id: "BILL-2026-002",
    customer: "Priya Sharma",
    phone: "9876543211",
    date: "10 Dec 2026",
    items: 5,
    amount: 7800,
    payment: "Cash",
    status: "Paid",
  },
  {
    id: "BILL-2026-003",
    customer: "Rahul Kumar",
    phone: "9876543212",
    date: "09 Dec 2026",
    items: 2,
    amount: 1850,
    payment: "Card",
    status: "Pending",
  },
  {
    id: "BILL-2026-004",
    customer: "Sneha R",
    phone: "9876543213",
    date: "09 Dec 2026",
    items: 4,
    amount: 5600,
    payment: "UPI",
    status: "Paid",
  },
  {
    id: "BILL-2026-005",
    customer: "Vijay Kumar",
    phone: "9876543214",
    date: "08 Dec 2026",
    items: 1,
    amount: 950,
    payment: "Cash",
    status: "Cancelled",
  },
  {
    id: "BILL-2026-006",
    customer: "Meena Devi",
    phone: "9876543215",
    date: "08 Dec 2026",
    items: 6,
    amount: 9200,
    payment: "Card",
    status: "Paid",
  },
];

const readSavedBills = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatBillDate = (date) => {
  if (!date) return "-";

  // Convert YYYY-MM-DD without a UTC date shift.
  const parts = String(date).split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    const parsed = new Date(Number(year), Number(month) - 1, Number(day));

    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }

  return date;
};

const statusStyles = {
  Paid: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function BillsList() {
  const navigate = useNavigate();

  const [savedBills, setSavedBills] = useState(readSavedBills);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");

  useEffect(() => {
    const refreshBills = () => setSavedBills(readSavedBills());

    window.addEventListener("storage", refreshBills);
    window.addEventListener("focus", refreshBills);

    return () => {
      window.removeEventListener("storage", refreshBills);
      window.removeEventListener("focus", refreshBills);
    };
  }, []);

  const bills = useMemo(() => {
    const combined = [...savedBills, ...initialBills];
    const uniqueBills = new Map();

    combined.forEach((bill) => {
      if (bill?.id) uniqueBills.set(bill.id, bill);
    });

    return Array.from(uniqueBills.values());
  }, [savedBills]);

  const filteredBills = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return bills.filter((bill) => {
      const billId = String(bill.id || "").toLowerCase();
      const customer = String(bill.customer || "").toLowerCase();
      const phone = String(bill.phone || "");

      const searchMatch =
        billId.includes(searchValue) ||
        customer.includes(searchValue) ||
        phone.includes(searchValue);

      const statusMatch =
        statusFilter === "All" || bill.status === statusFilter;

      const paymentMatch =
        paymentFilter === "All" || bill.payment === paymentFilter;

      return searchMatch && statusMatch && paymentMatch;
    });
  }, [bills, search, statusFilter, paymentFilter]);

  const totalAmount = bills.reduce(
    (sum, bill) =>
      bill.status === "Paid" ? sum + Number(bill.amount || 0) : sum,
    0
  );

  const paidCount = bills.filter((bill) => bill.status === "Paid").length;
  const pendingCount = bills.filter((bill) => bill.status === "Pending").length;

  const handleViewBill = (id) => {
    navigate(`/billing/bills/${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Bills Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all customer bills.
          </p>
        </div>

        <button
          onClick={() => navigate("/billing/new")}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create New Bill
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Bills"
          value={bills.length}
          icon={<FileText size={21} />}
          color="blue"
        />
        <SummaryCard
          title="Paid Bills"
          value={paidCount}
          icon={<FileText size={21} />}
          color="green"
        />
        <SummaryCard
          title="Pending Bills"
          value={pendingCount}
          icon={<Calendar size={21} />}
          color="orange"
        />
        <SummaryCard
          title="Total Collected"
          value={formatCurrency(totalAmount)}
          icon={<Download size={21} />}
          color="purple"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4 md:p-5">
          <div className="mb-4 flex items-center gap-2">
            <FileText size={19} className="text-blue-600" />
            <h2 className="font-semibold text-slate-800">All Bills</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {filteredBills.length} records
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bill, customer or phone..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
            >
              <option value="All">All Payment Methods</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Bill Number</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Items</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredBills.length > 0 ? (
                filteredBills.map((bill) => (
                  <tr key={bill.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <span className="font-semibold text-blue-600">
                        {bill.id}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {bill.customer}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {bill.phone || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatBillDate(bill.date)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {bill.items ?? bill.products?.length ?? 0}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {formatCurrency(bill.amount)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {bill.payment || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[bill.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {bill.status || "Pending"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => handleViewBill(bill.id)}
                        title="View Bill"
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No bills found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row">
          <p className="text-sm text-slate-500">
            Showing {filteredBills.length} of {bills.length} bills
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled
              className="rounded-lg border border-slate-200 p-2 text-slate-400 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={17} />
            </button>
            <span className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white">
              1
            </span>
            <button
              disabled
              className="rounded-lg border border-slate-200 p-2 text-slate-400 disabled:cursor-not-allowed"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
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
        <div className={`rounded-lg p-2.5 ${colors[color]}`}>{icon}</div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  );
}
