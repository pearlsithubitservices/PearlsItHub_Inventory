import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  SlidersHorizontal, ClipboardList, ScanLine, History, Package,
  TrendingUp, TrendingDown, Layers, Search, ChevronDown, CalendarDays,
  Plus, Eye, Pencil, MoreHorizontal, ChevronLeft, ChevronRight, X,
  CheckCircle2, Clock3, ArrowUpRight, ArrowDownRight, Warehouse,
  FileText, Save
} from "lucide-react";

const tabs = [
  { id: "adjustments", label: "Adjustments", icon: SlidersHorizontal },
  { id: "stock-count", label: "Stock Count", icon: ClipboardList },
  { id: "cycle-count", label: "Cycle Count", icon: ScanLine },
  { id: "adjustment-history", label: "Adjustment History", icon: History },
];

const initialAdjustments = [
  { id: 1, ref: "ADJ-00018", date: "29-11-2026", type: "Increase", product: "Milk (1 Ltr)", qty: "+20 Nos", reason: "Stock count difference", value: 800, status: "Approved" },
  { id: 2, ref: "ADJ-00017", date: "28-11-2026", type: "Decrease", product: "Sugar (1 Kg)", qty: "-5 Kg", reason: "Damaged / Expired", value: 210, status: "Approved" },
  { id: 3, ref: "ADJ-00016", date: "27-11-2026", type: "Increase", product: "Wheat Flour (1 Kg)", qty: "+10 Kg", reason: "Physical count higher", value: 450, status: "Approved" },
  { id: 4, ref: "ADJ-00015", date: "25-11-2026", type: "Decrease", product: "Oil (1 Ltr)", qty: "-2 Nos", reason: "Breakage", value: 320, status: "Approved" },
  { id: 5, ref: "ADJ-00014", date: "22-11-2026", type: "Increase", product: "Rice (5 Kg)", qty: "+15 Kg", reason: "Stock correction", value: 1200, status: "Pending" },
  { id: 6, ref: "ADJ-00013", date: "20-11-2026", type: "Decrease", product: "Coffee Powder", qty: "-3 Nos", reason: "Damaged packaging", value: 540, status: "Pending" },
];

const stockCounts = [
  { id: 1, ref: "SC-00008", date: "30-11-2026", warehouse: "Main Warehouse", items: 42, counted: 42, status: "Completed" },
  { id: 2, ref: "SC-00007", date: "27-11-2026", warehouse: "Chennai-WH", items: 35, counted: 28, status: "In Progress" },
  { id: 3, ref: "SC-00006", date: "24-11-2026", warehouse: "Mumbai-WH", items: 50, counted: 50, status: "Completed" },
  { id: 4, ref: "SC-00005", date: "20-11-2026", warehouse: "Main Warehouse", items: 26, counted: 0, status: "Pending" },
];

const cycleCounts = [
  { id: 1, ref: "CC-00012", date: "30-11-2026", category: "Dairy", warehouse: "Main Warehouse", products: 18, status: "Completed" },
  { id: 2, ref: "CC-00011", date: "28-11-2026", category: "Grocery", warehouse: "Chennai-WH", products: 32, status: "In Progress" },
  { id: 3, ref: "CC-00010", date: "25-11-2026", category: "Beverages", warehouse: "Mumbai-WH", products: 14, status: "Pending" },
];

const currency = (value) => `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

function StatCard({ icon: Icon, label, value, note, tone = "purple", trend }) {
  const tones = {
    purple: "bg-violet-50 text-violet-700",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm flex items-center gap-3 min-w-0">
      <div className={`h-11 w-11 shrink-0 rounded-xl flex items-center justify-center ${tones[tone]}`}><Icon size={21} /></div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-slate-500 truncate">{label}</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-[22px] leading-none font-extrabold tracking-tight text-slate-900">{value}</p>
          {trend && <span className={`text-[10px] font-bold ${tone === "red" ? "text-rose-600" : "text-emerald-600"}`}>{trend}</span>}
        </div>
        <p className="mt-1 text-[10px] text-slate-500">{note}</p>
      </div>
    </div>
  );
}

function Status({ value }) {
  const style = value === "Approved" || value === "Completed"
    ? "bg-emerald-50 text-emerald-700"
    : value === "Pending" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700";
  const Icon = value === "Approved" || value === "Completed" ? CheckCircle2 : Clock3;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap ${style}`}><Icon size={11} />{value}</span>;
}

const inputClass = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 placeholder:text-slate-400";

export default function InventoryMaintenance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = tabs.some((tab) => tab.id === searchParams.get("tab")) ? searchParams.get("tab") : "adjustments";
  const [adjustments, setAdjustments] = useState(initialAdjustments);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("adjustment");
  const [form, setForm] = useState({ product: "", sku: "", warehouse: "", type: "Increase", quantity: "", reason: "", date: "", notes: "" });
  const [notice, setNotice] = useState("");

  const changeTab = (id) => {
    setSearchParams(id === "adjustments" ? {} : { tab: id });
    setSearch("");
    setPage(1);
  };

  const filteredAdjustments = useMemo(() => adjustments.filter((item) => {
    const term = search.toLowerCase();
    const matchesSearch = [item.ref, item.product, item.reason].some((value) => value.toLowerCase().includes(term));
    return matchesSearch && (typeFilter === "All" || item.type === typeFilter) && (statusFilter === "All" || item.status === statusFilter);
  }), [adjustments, search, typeFilter, statusFilter]);

  const openCreate = (kind) => {
    setModalType(kind);
    setForm({ product: "", sku: "", warehouse: "", type: "Increase", quantity: "", reason: "", date: new Date().toISOString().slice(0, 10), notes: "" });
    setModalOpen(true);
  };

  const saveRecord = (event) => {
    event.preventDefault();
    if (modalType === "adjustment") {
      const quantity = Number(form.quantity);
      const next = {
        id: Date.now(),
        ref: `ADJ-${String(adjustments.length + 14).padStart(5, "0")}`,
        date: form.date ? form.date.split("-").reverse().join("-") : new Date().toLocaleDateString("en-GB"),
        type: form.type,
        product: form.product,
        qty: `${form.type === "Increase" ? "+" : "-"}${quantity} ${form.sku || "Nos"}`,
        reason: form.reason,
        value: 0,
        status: "Pending",
      };
      setAdjustments((current) => [next, ...current]);
      setSearchParams({ tab: "adjustments" });
      setNotice("Adjustment created in this frontend preview. It is not saved to the server.");
    } else {
      setNotice(`${modalType === "stock-count" ? "Stock count" : "Cycle count"} form submitted in this frontend preview. It is not saved to the server.`);
    }
    setModalOpen(false);
    setSearch("");
    setPage(1);
  };

  const visibleRows = filteredAdjustments.slice((page - 1) * 5, page * 5);
  const totalPages = Math.max(1, Math.ceil(filteredAdjustments.length / 5));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">Inventory Maintenance</h2>
          <p className="mt-1 text-xs text-slate-500">Manage stock counts, cycle counts, and inventory adjustments</p>
        </div>
        <span className="rounded-lg bg-violet-50 px-3 py-2 text-[11px] font-bold text-violet-700">Inventory Control</span>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => changeTab(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition ${activeTab === id ? "bg-violet-700 text-white shadow-md shadow-violet-200" : "border border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:text-violet-700"}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {activeTab === "adjustments" && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Package} label="Total Adjustments" value="18" note="This month" trend="↑ 12%" />
            <StatCard icon={TrendingUp} label="Increases (Add Stock)" value="12" note="This month" tone="green" trend="↑ 20%" />
            <StatCard icon={TrendingDown} label="Decreases (Remove Stock)" value="6" note="This month" tone="red" trend="↑ 7%" />
            <StatCard icon={Layers} label="Value Impact" value="₹48,320" note="This month" tone="blue" />
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm xl:flex-row xl:items-center">
            <div className="relative min-w-0 flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by reference no., product, or reason..." className={`${inputClass} pl-9`} />
            </div>
            <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }} className={`${inputClass} xl:w-36`}><option>All</option><option>Increase</option><option>Decrease</option></select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${inputClass} xl:w-36`}><option>All</option><option>Approved</option><option>Pending</option></select>
            <div className="relative xl:w-40"><CalendarDays size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="date" className={`${inputClass} pl-9`} aria-label="Filter by date" /></div>
            <button onClick={() => openCreate("adjustment")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-200 transition hover:bg-violet-800"><Plus size={15} />Create Adjustment</button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead className="bg-slate-50">
                  <tr>{["#", "Reference No.", "Date", "Type", "Product", "Quantity Change", "Reason", "Value (₹)", "Status", "Action"].map((heading) => <th key={heading} className="px-3 py-3 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">{heading}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.map((item, index) => (
                    <tr key={item.id} className="transition hover:bg-violet-50/30">
                      <td className="px-3 py-3 text-[11px] font-semibold text-slate-500">{(page - 1) * 5 + index + 1}</td>
                      <td className="px-3 py-3"><button className="text-[11px] font-extrabold text-violet-700 hover:underline" onClick={() => setNotice(`Reference ${item.ref} selected`)}>{item.ref}</button></td>
                      <td className="px-3 py-3 text-[11px] font-medium text-slate-600">{item.date}</td>
                      <td className="px-3 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${item.type === "Increase" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{item.type === "Increase" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{item.type}</span></td>
                      <td className="px-3 py-3 text-[11px] font-bold text-slate-800">{item.product}</td>
                      <td className={`px-3 py-3 text-[11px] font-extrabold ${item.type === "Increase" ? "text-emerald-700" : "text-rose-600"}`}>{item.qty}</td>
                      <td className="px-3 py-3 text-[11px] text-slate-600">{item.reason}</td>
                      <td className="px-3 py-3 text-[11px] font-semibold text-slate-700">{item.value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      <td className="px-3 py-3"><Status value={item.status} /></td>
                      <td className="px-3 py-3"><div className="flex items-center gap-2 text-slate-500"><button title="View" onClick={() => setNotice(`Viewing ${item.ref}`)} className="hover:text-violet-700"><Eye size={15} /></button><button title="Edit" onClick={() => setNotice(`Edit ${item.ref} is a frontend placeholder`)} className="hover:text-violet-700"><Pencil size={14} /></button><button title="More actions" onClick={() => setNotice(`More actions for ${item.ref}`)} className="hover:text-violet-700"><MoreHorizontal size={16} /></button></div></td>
                    </tr>
                  ))}
                  {visibleRows.length === 0 && <tr><td colSpan="10" className="px-4 py-12 text-center text-xs text-slate-500">No adjustments match your filters.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
              <p className="text-[11px] text-slate-500">Showing {filteredAdjustments.length ? (page - 1) * 5 + 1 : 0} to {Math.min(page * 5, filteredAdjustments.length)} of {filteredAdjustments.length} adjustments</p>
              <div className="flex items-center gap-1">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronLeft size={14} /></button>
                <span className="px-3 text-xs font-bold text-violet-700">{page} / {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"><ChevronRight size={14} /></button>
              </div>
            </div>
          </div>
        </>
      )}

      {(activeTab === "stock-count" || activeTab === "cycle-count") && (
        <CountTab
          kind={activeTab}
          rows={activeTab === "stock-count" ? stockCounts : cycleCounts}
          onCreate={() => openCreate(activeTab)}
        />
      )}

      {activeTab === "adjustment-history" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div><h3 className="text-sm font-extrabold text-slate-900">Adjustment History</h3><p className="mt-1 text-[11px] text-slate-500">View the record of inventory quantity corrections</p></div>
            <span className="rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-600">{adjustments.length} records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50"><tr>{["Reference No.", "Date", "Product", "Adjustment", "Reason", "Status"].map((h) => <th key={h} className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">{adjustments.map((item) => <tr key={item.id}><td className="px-4 py-3 text-xs font-bold text-violet-700">{item.ref}</td><td className="px-4 py-3 text-xs text-slate-600">{item.date}</td><td className="px-4 py-3 text-xs font-semibold text-slate-800">{item.product}</td><td className={`px-4 py-3 text-xs font-bold ${item.type === "Increase" ? "text-emerald-700" : "text-rose-600"}`}>{item.qty}</td><td className="px-4 py-3 text-xs text-slate-600">{item.reason}</td><td className="px-4 py-3"><Status value={item.status} /></td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}

      {notice && <div className="flex items-start justify-between gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-800"><p>{notice}</p><button onClick={() => setNotice("")}><X size={14} /></button></div>}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h3 className="text-base font-extrabold text-slate-900">{modalType === "adjustment" ? "Create Adjustment" : modalType === "stock-count" ? "Create Stock Count" : "Create Cycle Count"}</h3><p className="mt-1 text-[11px] text-slate-500">Enter the details below</p></div><button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
            <form onSubmit={saveRecord} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-[11px] font-bold text-slate-600">Product / Count Name<input required value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter product or count name" /></label>
                <label className="text-[11px] font-bold text-slate-600">SKU / Category<input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter SKU or category" /></label>
                <label className="text-[11px] font-bold text-slate-600">Warehouse<select required value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} className={`${inputClass} mt-1.5`}><option value="">Select warehouse</option><option>Main Warehouse</option><option>Chennai-WH</option><option>Mumbai-WH</option><option>Pune-WH</option></select></label>
                {modalType === "adjustment" && <label className="text-[11px] font-bold text-slate-600">Adjustment Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={`${inputClass} mt-1.5`}><option>Increase</option><option>Decrease</option></select></label>}
                {modalType === "adjustment" && <label className="text-[11px] font-bold text-slate-600">Quantity<input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter quantity" /></label>}
                <label className="text-[11px] font-bold text-slate-600">Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`${inputClass} mt-1.5`} /></label>
                <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">Reason / Notes<input required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter reason or notes" /></label>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-800"><Save size={14} />Save</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

function CountTab({ kind, rows, onCreate }) {
  const isStock = kind === "stock-count";
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div><h3 className="text-sm font-extrabold text-slate-900">{isStock ? "Stock Count" : "Cycle Count"}</h3><p className="mt-1 text-[11px] text-slate-500">{isStock ? "Compare physical stock with system quantities" : "Schedule and track regular stock verification"}</p></div>
        <button onClick={onCreate} className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800"><Plus size={14} />{isStock ? "Create Stock Count" : "Create Cycle Count"}</button>
      </div>
      <div className="grid grid-cols-1 gap-3 bg-slate-50/70 p-4 sm:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total Plans" value={rows.length} note="Count sessions" />
        <StatCard icon={CheckCircle2} label="Completed" value={rows.filter((r) => r.status === "Completed").length} note="Successfully counted" tone="green" />
        <StatCard icon={Clock3} label="Pending / In Progress" value={rows.filter((r) => r.status !== "Completed").length} note="Needs attention" tone="blue" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-slate-50"><tr>{(isStock ? ["Reference No.", "Date", "Warehouse", "Total Items", "Counted", "Status", "Action"] : ["Reference No.", "Date", "Category", "Warehouse", "Products", "Status", "Action"]).map((h) => <th key={h} className="px-4 py-3 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="hover:bg-violet-50/30"><td className="px-4 py-3 text-xs font-bold text-violet-700">{row.ref}</td><td className="px-4 py-3 text-xs text-slate-600">{row.date}</td>{isStock ? <><td className="px-4 py-3 text-xs text-slate-700">{row.warehouse}</td><td className="px-4 py-3 text-xs text-slate-700">{row.items}</td><td className="px-4 py-3 text-xs text-slate-700">{row.counted} / {row.items}</td></> : <><td className="px-4 py-3 text-xs text-slate-700">{row.category}</td><td className="px-4 py-3 text-xs text-slate-700">{row.warehouse}</td><td className="px-4 py-3 text-xs text-slate-700">{row.products}</td></>}<td className="px-4 py-3"><Status value={row.status} /></td><td className="px-4 py-3"><button className="text-slate-500 hover:text-violet-700" title="View count"><Eye size={15} /></button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
