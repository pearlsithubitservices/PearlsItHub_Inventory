
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  User,
  Calendar,
  Package,
  CreditCard,
  Banknote,
  Smartphone,
  Save,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "pearls_billing_bills";

const paymentMethods = [
  { name: "Cash", icon: Banknote },
  { name: "Card", icon: CreditCard },
  { name: "UPI", icon: Smartphone },
  { name: "Bank Transfer", icon: CreditCard },
];

const readSavedBills = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
};

const createBillNumber = () => {
  const year = new Date().getFullYear();
  const existingBills = readSavedBills();

  const numbers = existingBills
    .map((bill) => {
      const match = String(bill.id || "").match(
        new RegExp(`^BILL-${year}-(\\d+)$`)
      );
      return match ? Number(match[1]) : 0;
    });

  const nextNumber = Math.max(0, ...numbers) + 1;
  return `BILL-${year}-${String(nextNumber).padStart(3, "0")}`;
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const NewBill = () => {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [billDate, setBillDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(18);
  const [savedBill, setSavedBill] = useState(null);

  const [items, setItems] = useState([
    { id: 1, name: "", sku: "", quantity: 1, price: 0 },
  ]);

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  const discountAmount = (subtotal * Number(discount || 0)) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;
  const grandTotal = taxableAmount + taxAmount;

  const updateItem = (id, field, value) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((current) => [
      ...current,
      {
        id: Date.now(),
        name: "",
        sku: "",
        quantity: 1,
        price: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    if (items.length > 1) {
      setItems((current) => current.filter((item) => item.id !== id));
    }
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!customer.name.trim()) {
      alert("Please enter the customer name.");
      return;
    }

    if (
      items.some(
        (item) =>
          !item.name.trim() ||
          Number(item.quantity) <= 0 ||
          Number(item.price) < 0
      )
    ) {
      alert("Please enter valid product details.");
      return;
    }

    if (
      Number(discount) < 0 ||
      Number(discount) > 100 ||
      Number(taxRate) < 0
    ) {
      alert("Please enter valid discount and tax values.");
      return;
    }

    const bill = {
      id: createBillNumber(),
      customer: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email.trim(),
      date: billDate,
      items: items.length,
      products: items.map((item) => ({
        name: item.name.trim(),
        sku: item.sku.trim(),
        quantity: Number(item.quantity),
        price: Number(item.price),
        amount: Number(item.quantity) * Number(item.price),
      })),
      subtotal,
      discount: Number(discount),
      discountAmount,
      taxRate: Number(taxRate),
      taxAmount,
      amount: grandTotal,
      payment: paymentMethod,
      status: "Paid",
      createdAt: new Date().toISOString(),
    };

    try {
      const existingBills = readSavedBills();
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([bill, ...existingBills])
      );
      setSavedBill(bill);
    } catch {
      alert("Unable to save the bill in this browser. Check browser storage.");
    }
  };

  const resetForm = () => {
    setCustomer({ name: "", phone: "", email: "" });
    setBillDate(new Date().toISOString().split("T")[0]);
    setPaymentMethod("Cash");
    setDiscount(0);
    setTaxRate(18);
    setItems([
      { id: Date.now(), name: "", sku: "", quantity: 1, price: 0 },
    ]);
    setSavedBill(null);
  };

  if (savedBill) {
    return (
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="mx-auto mt-16 max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="text-green-600" size={34} />
          </div>

          <h2 className="text-2xl font-bold text-slate-800">
            Bill Created Successfully
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Your bill has been saved in this browser and is available in View Bills.
          </p>

          <div className="my-6 space-y-3 rounded-xl bg-slate-50 p-4 text-left">
            <div>
              <p className="text-sm text-slate-500">Bill Number</p>
              <p className="font-semibold text-slate-800">{savedBill.id}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Customer</p>
              <p className="font-semibold text-slate-800">{savedBill.customer}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Payment Method</p>
              <p className="font-semibold text-slate-800">{savedBill.payment}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Amount</p>
              <p className="text-2xl font-bold text-violet-700">
                {formatCurrency(savedBill.amount)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Create Another Bill
            </button>
            <button
              type="button"
              onClick={() => navigate("/billing/bills")}
              className="flex-1 rounded-lg bg-violet-700 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-800"
            >
              View Bills
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/executive/billing")}
              className="rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-100"
              aria-label="Back to billing dashboard"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Create New Bill
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Add customer and product details to prepare a bill.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700">
            <span className="h-2 w-2 rounded-full bg-violet-600" />
            New Bill
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <User size={21} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Customer Information</h2>
                <p className="text-xs text-slate-500">Enter the customer details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  placeholder="Enter customer name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="Enter phone number"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  placeholder="Enter email address"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-violet-50 p-2.5 text-violet-700">
                <Calendar size={21} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Bill Information</h2>
                <p className="text-xs text-slate-500">Bill date and payment details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Bill Date
                </label>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
                >
                  {paymentMethods.map((method) => (
                    <option key={method.name} value={method.name}>
                      {method.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600">
                  <Package size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">Product Details</h2>
                  <p className="text-xs text-slate-500">Add products to this bill</p>
                </div>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
              >
                <Plus size={17} />
                Add Product
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-bold text-slate-700">Product {index + 1}</p>
                    <button
                      type="button"
                      disabled={items.length === 1}
                      onClick={() => removeItem(item.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Remove product ${index + 1}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="lg:col-span-2">
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Product Name</label>
                      <input
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                        placeholder="Enter product name"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">SKU</label>
                      <input
                        value={item.sku}
                        onChange={(e) => updateItem(item.id, "sku", e.target.value)}
                        placeholder="Product SKU"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Unit Price (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => updateItem(item.id, "price", e.target.value)}
                        placeholder="0.00"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">Amount</label>
                      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-800">
                        {formatCurrency(Number(item.quantity || 0) * Number(item.price || 0))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
                  <CreditCard size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">Payment Details</h2>
                  <p className="text-xs text-slate-500">Select how the customer will pay</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.name;

                  return (
                    <button
                      key={method.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPaymentMethod(method.name)}
                      className={`flex min-h-14 items-center gap-2 rounded-lg border p-3 text-sm font-semibold transition ${
                        active
                          ? "border-violet-600 bg-violet-100 text-violet-800 ring-2 ring-violet-200"
                          : "border-slate-200 bg-white text-slate-600 hover:border-violet-300 hover:bg-violet-50"
                      }`}
                    >
                      <Icon size={18} />
                      {method.name}
                      {active && <CheckCircle2 size={16} className="ml-auto" />}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Selected payment: <strong className="text-violet-700">{paymentMethod}</strong>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="mb-5 font-bold text-slate-800">Bill Summary</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <label className="text-slate-500">Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-right outline-none focus:border-violet-500"
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Discount Amount</span>
                  <span className="font-semibold text-red-500">- {formatCurrency(discountAmount)}</span>
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <label className="text-slate-500">Tax (%)</label>
                  <input
                    type="number"
                    min="0"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-right outline-none focus:border-violet-500"
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Tax Amount</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="border-t border-dashed border-slate-300 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Grand Total</span>
                    <span className="text-2xl font-extrabold text-violet-700">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate("/executive/billing")}
              className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-800"
            >
              <Save size={18} />
              Save Bill
            </button>
          </div>
          <p className="text-right text-xs text-slate-400">
            Saved locally in this browser only — no backend connection.
          </p>
        </form>
      </div>
    </div>
  );
};

export default NewBill;
