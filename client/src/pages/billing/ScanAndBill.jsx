
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ScanLine,
  Package,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Search,
  CheckCircle,
  RotateCcw,
} from "lucide-react";

const demoProducts = [
  {
    id: 1,
    name: "Rice 5kg",
    sku: "RICE-001",
    barcode: "890100100001",
    price: 350,
    stock: 25,
  },
  {
    id: 2,
    name: "Sunflower Oil 1L",
    sku: "OIL-001",
    barcode: "890100100002",
    price: 145,
    stock: 40,
  },
  {
    id: 3,
    name: "Sugar 1kg",
    sku: "SUGAR-001",
    barcode: "890100100003",
    price: 48,
    stock: 60,
  },
  {
    id: 4,
    name: "Milk 1L",
    sku: "MILK-001",
    barcode: "890100100004",
    price: 65,
    stock: 30,
  },
  {
    id: 5,
    name: "Wheat Flour 5kg",
    sku: "FLOUR-001",
    barcode: "890100100005",
    price: 220,
    stock: 20,
  },
];

export default function ScanAndBill() {
  const navigate = useNavigate();
  const barcodeRef = useRef(null);

  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const tax = subtotal * 0.05;
  const grandTotal = subtotal + tax;

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const addProduct = (value = barcode) => {
    const code = value.trim();

    if (!code) {
      showMessage("Please scan or enter a barcode.", "error");
      return;
    }

    const product = demoProducts.find(
      (item) => item.barcode === code || item.sku.toLowerCase() === code.toLowerCase()
    );

    if (!product) {
      showMessage(`Product not found for barcode: ${code}`, "error");
      setBarcode("");
      barcodeRef.current?.focus();
      return;
    }

    const existingItem = cart.find((item) => item.id === product.id);

    if (existingItem && existingItem.quantity >= product.stock) {
      showMessage("Available stock limit reached.", "error");
      setBarcode("");
      barcodeRef.current?.focus();
      return;
    }

    setCart((previous) => {
      const found = previous.find((item) => item.id === product.id);

      if (found) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });

    showMessage(`${product.name} added to cart.`);
    setBarcode("");
    barcodeRef.current?.focus();
  };

  const updateQuantity = (id, change) => {
    setCart((previous) =>
      previous
        .map((item) => {
          if (item.id !== id) return item;

          const nextQuantity = item.quantity + change;

          if (nextQuantity <= 0) return null;

          if (nextQuantity > item.stock) {
            showMessage("Available stock limit reached.", "error");
            return item;
          }

          return { ...item, quantity: nextQuantity };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (id) => {
    setCart((previous) => previous.filter((item) => item.id !== id));
  };

  const resetCart = () => {
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setBarcode("");
    setMessage("");
    barcodeRef.current?.focus();
  };

  const completeBill = () => {
    if (cart.length === 0) {
      showMessage("Please scan at least one product.", "error");
      return;
    }

    if (customerPhone && !/^\d{10}$/.test(customerPhone)) {
      showMessage("Enter a valid 10-digit phone number.", "error");
      return;
    }

    showMessage(
      "Demo bill completed successfully. No data was saved to the server."
    );
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setBarcode("");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-[1500px] space-y-5">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/executive/billing")}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Scan & Bill
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Scan product barcodes and create customer bills
              </p>
            </div>
          </div>

          <button
            onClick={resetCart}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw size={17} />
            Clear Cart
          </button>
        </div>

        {/* Barcode Scanner */}
        <section className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-700">
              <ScanLine size={25} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Barcode Scanner
              </h2>
              <p className="text-sm text-slate-500">
                Scan a product barcode or enter the code manually
              </p>
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              addProduct();
            }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <ScanLine
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-600"
              />
              <input
                ref={barcodeRef}
                autoFocus
                value={barcode}
                onChange={(event) => setBarcode(event.target.value)}
                placeholder="Scan or enter barcode / SKU..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-base outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-7 py-4 font-bold text-white hover:bg-violet-800"
            >
              <Plus size={19} />
              Add Product
            </button>
          </form>

          {message && (
            <p
              className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${
                messageType === "error"
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {message}
            </p>
          )}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

          {/* Cart */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-8">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-violet-700" size={21} />
                <h2 className="text-lg font-bold text-slate-900">
                  Scanned Products
                </h2>
              </div>

              <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-bold text-violet-700">
                {cart.length} Items
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">
                <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
                  <Package size={38} />
                </div>
                <h3 className="font-bold text-slate-700">
                  No products scanned yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Scan a barcode above to add products to this bill.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-4 py-4">Price</th>
                      <th className="px-4 py-4">Quantity</th>
                      <th className="px-4 py-4">Amount</th>
                      <th className="px-4 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {cart.map((item) => (
                      <tr key={item.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {item.sku} · {item.barcode}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm font-medium text-slate-700">
                          ₹{item.price.toFixed(2)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"
                            >
                              <Minus size={14} />
                            </button>

                            <span className="w-6 text-center text-sm font-bold">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm font-bold text-slate-800">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </td>

                        <td className="px-4 py-4">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            title="Remove product"
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Bill Summary */}
          <section className="space-y-5 xl:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Customer Details
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600">
                    Customer Name
                  </label>
                  <input
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Enter customer name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600">
                    Phone Number
                  </label>
                  <input
                    value={customerPhone}
                    onChange={(event) =>
                      setCustomerPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Bill Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-slate-500">
                  <span>GST (5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Grand Total
                    </span>
                    <span className="text-2xl font-extrabold text-violet-700">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={completeBill}
                disabled={cart.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3.5 font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <CheckCircle size={19} />
                Complete Bill
              </button>

              <p className="mt-3 text-center text-xs text-slate-400">
                Frontend demo only · Not saved to server
              </p>
            </div>
          </section>
        </div>

        {/* Demo barcode reference */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <Search size={18} className="text-violet-700" />
            <h3 className="font-bold text-slate-800">
              Demo Barcode Reference
            </h3>
          </div>

          <p className="mb-4 text-sm text-slate-500">
            Use these sample codes to test the scanning workflow.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {demoProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addProduct(product.barcode)}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-violet-200 hover:bg-violet-50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {product.barcode}
                  </p>
                </div>
                <Plus size={17} className="text-violet-700" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
