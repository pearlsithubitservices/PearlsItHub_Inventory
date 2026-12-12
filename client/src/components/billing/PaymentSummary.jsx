import { CreditCard, Wallet, Banknote, Smartphone } from "lucide-react";

const paymentIcons = {
  Cash: { icon: Banknote, color: "text-emerald-600", bg: "bg-emerald-50" },
  Card: { icon: CreditCard, color: "text-orange-600", bg: "bg-orange-50" },
  UPI: { icon: Smartphone, color: "text-green-600", bg: "bg-green-50" },
  Bank_Transfer: { icon: CreditCard, color: "text-blue-600", bg: "bg-blue-50" },
  Credit: { icon: Wallet, color: "text-violet-600", bg: "bg-violet-50" },
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function PaymentSummary({ payments }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Wallet size={22} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">Payment Mode Summary</h3>
      </div>
      <div className="space-y-3">
        {payments.map((payment) => {
          const appearance = paymentIcons[payment.method] || paymentIcons.Credit;
          const Icon = appearance.icon;
          return (
            <div key={payment.method} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${appearance.bg}`}>
                  <Icon size={19} className={appearance.color} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {payment.method?.replace("_", " ")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {payment.bills} {payment.bills === 1 ? "bill" : "bills"}
                  </p>
                </div>
              </div>
              <p className="text-sm font-bold text-slate-800">{formatCurrency(payment.amount)}</p>
            </div>
          );
        })}
        {payments.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-500">No payments in this period.</p>
        )}
      </div>
    </section>
  );
}
