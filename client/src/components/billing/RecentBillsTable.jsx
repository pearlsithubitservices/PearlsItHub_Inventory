
import { ArrowRight, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

const bills = [
  { id: "BILL-1489", customer: "Ramesh Kumar", items: 3, amount: 2450, payment: "UPI", status: "Paid" },
  { id: "BILL-1488", customer: "Priya S", items: 2, amount: 1200, payment: "Cash", status: "Paid" },
  { id: "BILL-1487", customer: "Karthik M", items: 5, amount: 3780, payment: "Card", status: "Paid" },
  { id: "BILL-1486", customer: "Satheesh R", items: 1, amount: 890, payment: "Cash", status: "Paid" },
  { id: "BILL-1485", customer: "Saroja Devi", items: 4, amount: 4320, payment: "UPI", status: "Paid" },
];

const formatAmount = (amount) =>
  `₹${amount.toLocaleString("en-IN")}`;

export default function RecentBillsTable() {
  const navigate = useNavigate();

  return (
    <section className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="text-violet-600" size={22} />
          <h3 className="text-lg font-bold text-slate-900">
            Recent Bills
          </h3>
        </div>

        <button
          onClick={() => navigate("/billing/bills")}
          className="flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900"
        >
          View All <ArrowRight size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[570px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs text-slate-600">
              <th className="rounded-l-lg px-3 py-3">Invoice No.</th>
              <th className="px-3 py-3">Customer</th>
              <th className="px-3 py-3">Items</th>
              <th className="px-3 py-3">Amount</th>
              <th className="px-3 py-3">Payment</th>
              <th className="rounded-r-lg px-3 py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {bills.map((bill) => (
              <tr
                key={bill.id}
                onClick={() => navigate(`/billing/bills/${bill.id}`)}
                className="cursor-pointer border-b border-slate-100 last:border-0 hover:bg-violet-50/50"
              >
                <td className="px-3 py-3 font-semibold text-slate-800">
                  {bill.id}
                </td>
                <td className="px-3 py-3 text-slate-600">{bill.customer}</td>
                <td className="px-3 py-3 text-slate-600">{bill.items}</td>
                <td className="px-3 py-3 font-semibold text-slate-800">
                  {formatAmount(bill.amount)}
                </td>
                <td className="px-3 py-3 text-slate-600">{bill.payment}</td>
                <td className="px-3 py-3">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    {bill.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
