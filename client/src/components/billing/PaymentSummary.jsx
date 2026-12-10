
import { CreditCard, Wallet, Banknote, Smartphone } from "lucide-react";

const payments = [
  { name: "UPI", bills: "18 Bills", amount: "₹28,500", icon: Smartphone, color: "text-green-600", bg: "bg-green-50" },
  { name: "Cash", bills: "6 Bills", amount: "₹7,200", icon: Banknote, color: "text-emerald-600", bg: "bg-emerald-50" },
  { name: "Card", bills: "3 Bills", amount: "₹5,780", icon: CreditCard, color: "text-orange-600", bg: "bg-orange-50" },
  { name: "Credit", bills: "1 Bill", amount: "₹2,820", icon: Wallet, color: "text-violet-600", bg: "bg-violet-50" },
];

export default function PaymentSummary() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Wallet size={22} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">
          Payment Mode Summary
        </h3>
      </div>

      <div className="space-y-3">
        {payments.map((payment) => {
          const Icon = payment.icon;

          return (
            <div
              key={payment.name}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${payment.bg}`}>
                  <Icon size={19} className={payment.color} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {payment.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {payment.bills}
                  </p>
                </div>
              </div>

              <p className="text-sm font-bold text-slate-800">
                {payment.amount}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
