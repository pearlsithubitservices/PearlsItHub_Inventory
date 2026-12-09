
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Warehouse,
  CalendarDays,
  User,
  Package,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const sampleProducts = [
  { id: "PRD-001", name: "Premium Rice", sku: "RIC-001", stock: 500 },
  { id: "PRD-002", name: "Wheat Flour", sku: "WHT-002", stock: 300 },
  { id: "PRD-003", name: "Sugar", sku: "SUG-003", stock: 250 },
  { id: "PRD-004", name: "Cooking Oil", sku: "OIL-004", stock: 200 },
  { id: "PRD-005", name: "Toor Dal", sku: "DAL-005", stock: 180 },
];

const initialForm = {
  auditType: "Full Audit",
  warehouse: "",
  auditDate: new Date().toISOString().slice(0, 10),
  scheduledDate: "",
  assignedTo: "",
  teamMembers: [],
  priority: "Normal",
  instructions: "",
  remarks: "",
};

const CreateAudit = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productToAdd, setProductToAdd] = useState("");
  const [errors, setErrors] = useState({});

  const [isSaving, setIsSaving] = useState(false);

  const auditId = `AUD-${Date.now().toString().slice(-6)}`;

  const inputClass =
    "mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "text-sm font-semibold text-slate-700";

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const addProduct = () => {
    if (!productToAdd) return;

    const product = sampleProducts.find(
      (item) => item.id === productToAdd
    );

    if (!product) return;

    if (selectedProducts.some((item) => item.id === product.id)) {
      return;
    }

    setSelectedProducts((previous) => [
      ...previous,
      {
        ...product,
        countedQuantity: "",
      },
    ]);

    setProductToAdd("");
  };

  const removeProduct = (productId) => {
    setSelectedProducts((previous) =>
      previous.filter((item) => item.id !== productId)
    );
  };

  const updateProductCount = (productId, value) => {
    if (value !== "" && (!/^\d+$/.test(value) || Number(value) < 0)) {
      return;
    }

    setSelectedProducts((previous) =>
      previous.map((item) =>
        item.id === productId
          ? { ...item, countedQuantity: value }
          : item
      )
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.warehouse) {
      newErrors.warehouse = "Please select a warehouse.";
    }

    if (!form.auditType) {
      newErrors.auditType = "Please select an audit type.";
    }

    if (!form.assignedTo.trim()) {
      newErrors.assignedTo = "Please assign an auditor.";
    }

    if (!form.auditDate) {
      newErrors.auditDate = "Please select an audit date.";
    }

    if (selectedProducts.length === 0) {
      newErrors.products = "Please add at least one product.";
    }

    if (
      form.scheduledDate &&
      form.scheduledDate < form.auditDate
    ) {
      newErrors.scheduledDate =
        "Scheduled date cannot be earlier than the audit date.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const saveAudit = (status) => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);

    const newAudit = {
      id: auditId,
      ...form,
      status,
      products: selectedProducts.map((product) => ({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        systemQuantity: product.stock,
        physicalQuantity: null,
        countedQuantity: null,
        variance: null,
      })),
      totalProducts: selectedProducts.length,
      countedProducts: 0,
      discrepancy: 0,
      createdAt: new Date().toISOString(),
    };

    try {
      const existingAudits = JSON.parse(
        localStorage.getItem("inventoryAudits") || "[]"
      );

      localStorage.setItem(
        "inventoryAudits",
        JSON.stringify([...existingAudits, newAudit])
      );

      alert(
        status === "Draft"
          ? "Audit saved as draft successfully."
          : "Audit created successfully."
      );

      navigate("/audit/list");
    } catch (error) {
      console.error("Unable to save audit:", error);
      alert("Unable to save the audit. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/audit")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#1e5fa5]"
          >
            <ArrowLeft size={16} />
            Back to Audit Dashboard
          </button>

          <div className="flex items-center gap-2">
            <ClipboardList size={23} className="text-[#1e5fa5]" />

            <h1 className="text-xl font-bold text-slate-800">
              Create Inventory Audit
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Configure an audit, assign a team and select products for physical verification.
          </p>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
          <p className="text-xs font-medium text-slate-500">
            Audit Reference
          </p>
          <p className="mt-1 font-bold text-[#1e5fa5]">
            {auditId}
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        {[
          { number: "01", title: "Audit Information", active: true },
          { number: "02", title: "Product Selection", active: true },
          { number: "03", title: "Review & Create", active: false },
        ].map((step) => (
          <div key={step.number} className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ${
              step.active
                ? "bg-[#1e5fa5] text-white"
                : "bg-slate-100 text-slate-400"
            }`}>
              {step.number}
            </div>

            <span className={`text-sm font-semibold ${
              step.active ? "text-slate-800" : "text-slate-400"
            }`}>
              {step.title}
            </span>
          </div>
        ))}
      </div>

      {/* Audit Information */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="rounded-lg bg-blue-50 p-2 text-[#1e5fa5]">
            <ClipboardList size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Audit Information
            </h2>
            <p className="text-xs text-slate-500">
              Enter the basic details of this inventory audit.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">

          <div>
            <label className={labelClass}>Audit Type *</label>
            <select
              value={form.auditType}
              onChange={(e) => updateField("auditType", e.target.value)}
              className={inputClass}
            >
              <option value="Full Audit">Full Audit</option>
              <option value="Cycle Count">Cycle Count</option>
              <option value="Spot Audit">Spot Audit</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Warehouse *</label>
            <select
              value={form.warehouse}
              onChange={(e) => updateField("warehouse", e.target.value)}
              className={`${inputClass} ${errors.warehouse ? "border-red-400" : ""}`}
            >
              <option value="">Select Warehouse</option>
              <option value="Main Warehouse">Main Warehouse</option>
              <option value="Branch Warehouse">Branch Warehouse</option>
              <option value="Cold Storage">Cold Storage</option>
            </select>
            {errors.warehouse && (
              <p className="mt-1 text-xs text-red-600">{errors.warehouse}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Priority</label>
            <select
              value={form.priority}
              onChange={(e) => updateField("priority", e.target.value)}
              className={inputClass}
            >
              <option value="Low">Low</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Audit Date *</label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                value={form.auditDate}
                onChange={(e) => updateField("auditDate", e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
            {errors.auditDate && (
              <p className="mt-1 text-xs text-red-600">{errors.auditDate}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Scheduled Date</label>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                min={form.auditDate}
                value={form.scheduledDate}
                onChange={(e) => updateField("scheduledDate", e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
            {errors.scheduledDate && (
              <p className="mt-1 text-xs text-red-600">{errors.scheduledDate}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Assigned Auditor *</label>
            <div className="relative">
              <User
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={form.assignedTo}
                onChange={(e) => updateField("assignedTo", e.target.value)}
                placeholder="Enter auditor name"
                className={`${inputClass} pl-10 ${errors.assignedTo ? "border-red-400" : ""}`}
              />
            </div>
            {errors.assignedTo && (
              <p className="mt-1 text-xs text-red-600">{errors.assignedTo}</p>
            )}
          </div>
        </div>
      </div>

      {/* Product Selection */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-[#1e5fa5]">
              <Package size={19} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Product Selection
              </h2>
              <p className="text-xs text-slate-500">
                Select products to include in this audit.
              </p>
            </div>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1e5fa5]">
            {selectedProducts.length} Products Selected
          </span>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row">
          <select
            value={productToAdd}
            onChange={(e) => setProductToAdd(e.target.value)}
            className={inputClass.replace("mt-1.5 ", "")}
          >
            <option value="">Select a product to add</option>
            {sampleProducts
              .filter(
                (product) =>
                  !selectedProducts.some((item) => item.id === product.id)
              )
              .map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.sku})
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={addProduct}
            disabled={!productToAdd}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1e5fa5] px-5 text-sm font-semibold text-white hover:bg-[#174b85] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>

        {errors.products && (
          <p className="px-5 pb-3 text-xs text-red-600">
            {errors.products}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="border-y border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">System Quantity</th>
                <th className="px-5 py-3">Physical Quantity</th>
                <th className="px-5 py-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {selectedProducts.length > 0 ? (
                selectedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-blue-50/40">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {product.name}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {product.sku}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {product.stock}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-500">
                        To be entered during physical counting
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Remove product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center">
                    <Package
                      size={32}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-700">
                      No products selected
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Select products above to add them to this audit.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Instructions and Remarks */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="rounded-lg bg-blue-50 p-2 text-[#1e5fa5]">
            <FileText size={19} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-800">
              Instructions & Remarks
            </h2>
            <p className="text-xs text-slate-500">
              Add relevant information for the assigned audit team.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>Audit Instructions</label>
            <textarea
              rows={4}
              value={form.instructions}
              onChange={(e) => updateField("instructions", e.target.value)}
              placeholder="Enter instructions for the audit team..."
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className={labelClass}>Additional Remarks</label>
            <textarea
              rows={4}
              value={form.remarks}
              onChange={(e) => updateField("remarks", e.target.value)}
              placeholder="Enter additional remarks..."
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* Stock Control Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Important Stock Control Notice
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Creating an audit does not change available stock. Physical
            quantities must be recorded during counting. Any stock
            adjustment must go through reconciliation and authorized approval.
          </p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => navigate("/audit")}
          className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => saveAudit("Draft")}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Save size={16} />
            Save as Draft
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => saveAudit("Pending")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85] disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
            {isSaving ? "Saving..." : "Create Audit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateAudit;
