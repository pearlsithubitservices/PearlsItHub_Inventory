import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays, Plus, Search, RefreshCw, AlertTriangle, Eye, Pencil,
  MoreHorizontal, ChevronLeft, ChevronRight, X, Package, Warehouse,
  User, CheckCircle2, Trash2, RotateCcw,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const initialRecords = [
  { id: "CC-00024", product: "Milk (1 Ltr)", sku: "MLK-001", image: "🥛", warehouse: "Main Warehouse", frequency: "Weekly", nextDate: "2026-11-29", assigned: "Kishore K", initials: "KS", status: "Scheduled", notes: "" },
  { id: "CC-00023", product: "Sugar (1 Kg)", sku: "SGR-001", image: "🧂", warehouse: "Main Warehouse", frequency: "Monthly", nextDate: "2026-11-30", assigned: "Pavithra S", initials: "PV", status: "In Progress", notes: "" },
  { id: "CC-00022", product: "Wheat Flour (1 Kg)", sku: "FLR-001", image: "🌾", warehouse: "Branch Warehouse", frequency: "Monthly", nextDate: "2026-12-01", assigned: "Leo R", initials: "LE", status: "Due Today", notes: "" },
  { id: "CC-00021", product: "Cooking Oil (1 Ltr)", sku: "OIL-001", image: "🫒", warehouse: "Main Warehouse", frequency: "Quarterly", nextDate: "2026-12-15", assigned: "Kishore K", initials: "KS", status: "Scheduled", notes: "" },
  { id: "CC-00020", product: "Rice (5 Kg)", sku: "RCE-005", image: "🍚", warehouse: "Cold Storage", frequency: "Monthly", nextDate: "2026-12-20", assigned: "Pavithra S", initials: "PV", status: "Overdue", notes: "" },
  { id: "CC-00019", product: "Basmati Rice (1 Kg)", sku: "RCE-006", image: "🍚", warehouse: "Branch Warehouse", frequency: "Weekly", nextDate: "2026-12-22", assigned: "Leo R", initials: "LE", status: "Scheduled", notes: "" },
  { id: "CC-00018", product: "Tea Powder (500 g)", sku: "TEA-002", image: "🍵", warehouse: "Main Warehouse", frequency: "Monthly", nextDate: "2026-12-24", assigned: "Kishore K", initials: "KS", status: "Scheduled", notes: "" },
  { id: "CC-00017", product: "Washing Powder (1 Kg)", sku: "CLN-001", image: "🧴", warehouse: "Cold Storage", frequency: "Quarterly", nextDate: "2026-12-27", assigned: "Pavithra S", initials: "PV", status: "Scheduled", notes: "" },
];

const statusStyles = {
  Scheduled: "bg-emerald-50 text-emerald-700",
  "Due Today": "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Overdue: "bg-rose-50 text-rose-700",
  Completed: "bg-slate-100 text-slate-600",
};

function StatusPill({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[status] || statusStyles.Scheduled}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, tone, trend }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-700",
    red: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="flex min-h-[76px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={23} /></div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-slate-600">{label}</p>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="text-2xl font-extrabold leading-none text-slate-900">{value}</span>
          {trend && <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">{trend}</span>}
        </div>
      </div>
    </div>
  );
}

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`max-h-[92vh] w-full ${wide ? "max-w-2xl" : "max-w-lg"} overflow-y-auto rounded-2xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div><h3 className="text-base font-extrabold text-slate-900">{title}</h3><p className="mt-1 text-[11px] text-slate-500">{subtitle}</p></div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

const blankForm = {
  product: "", sku: "", warehouse: "", frequency: "Weekly",
  nextDate: "2026-12-08", assigned: "", notes: "",
};

export default function CycleCount() {
  const [records, setRecords] = useState(initialRecords);
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [frequencyFilter, setFrequencyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [menuFor, setMenuFor] = useState(null);
  const [notice, setNotice] = useState("");
  const pageSize = 5;

  const filtered = useMemo(() => records.filter((r) =>
    (!warehouseFilter || r.warehouse === warehouseFilter) &&
    (!frequencyFilter || r.frequency === frequencyFilter) &&
    (!statusFilter || r.status === statusFilter) &&
    [r.id, r.product, r.sku, r.warehouse, r.assigned].some((v) => String(v).toLowerCase().includes(search.toLowerCase()))
  ), [records, warehouseFilter, frequencyFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const counts = {
    scheduled: records.filter((r) => r.status === "Scheduled").length + 21,
    due: records.filter((r) => r.status === "Due Today").length + 4,
    progress: records.filter((r) => r.status === "In Progress").length + 6,
    overdue: records.filter((r) => r.status === "Overdue").length + 2,
  };

  const openCreate = () => {
    setForm(blankForm);
    setSelected(null);
    setModal("form");
  };

  const openEdit = (record) => {
    setSelected(record);
    setForm({ product: record.product, sku: record.sku, warehouse: record.warehouse, frequency: record.frequency, nextDate: record.nextDate, assigned: record.assigned, notes: record.notes || "" });
    setModal("form");
    setMenuFor(null);
  };

  const saveRecord = (e) => {
    e.preventDefault();
    if (selected) {
      setRecords((old) => old.map((r) => r.id === selected.id ? { ...r, ...form, initials: form.assigned.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase() } : r));
      setNotice("Cycle count updated successfully.");
    } else {
      const nextNumber = Math.max(...records.map((r) => Number(r.id.split("-")[1])), 0) + 1;
      setRecords((old) => [{ ...form, id: `CC-${String(nextNumber).padStart(5, "0")}`, image: "📦", initials: form.assigned.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase(), status: "Scheduled" }, ...old]);
      setNotice("Cycle count created successfully.");
      setPage(1);
    }
    setModal("");
  };

  const deleteRecord = () => {
    setRecords((old) => old.filter((r) => r.id !== selected.id));
    setSelected(null);
    setModal("");
    setNotice("Cycle count deleted.");
  };

  const updateStatus = (status) => {
    setRecords((old) => old.map((r) => r.id === selected.id ? { ...r, status } : r));
    setSelected((old) => ({ ...old, status }));
    setNotice(`Cycle count marked as ${status}.`);
    setModal("");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><Package size={25} /></div>
          <div><h2 className="text-xl font-extrabold text-slate-900">Cycle Count</h2><p className="text-xs text-slate-500">Schedule recurring inventory checks by product and warehouse.</p></div>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"><Plus size={15} />Create Cycle Count</button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Scheduled" value={counts.scheduled} tone="blue" trend="↑ +14%" />
        <StatCard icon={CalendarDays} label="Due Today" value={counts.due} tone="amber" />
        <StatCard icon={RefreshCw} label="In Progress" value={counts.progress} tone="violet" />
        <StatCard icon={AlertTriangle} label="Overdue" value={counts.overdue} tone="red" />
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-4 md:p-4">
        <label className="text-[11px] font-bold text-slate-700">Warehouse
          <span className="relative mt-1.5 block"><Warehouse size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><select value={warehouseFilter} onChange={(e) => { setWarehouseFilter(e.target.value); setPage(1); }} className={`${inputClass} pl-9`}><option value="">All Warehouses</option>{["Main Warehouse", "Branch Warehouse", "Cold Storage"].map((v) => <option key={v}>{v}</option>)}</select></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Frequency
          <span className="relative mt-1.5 block"><RefreshCw size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><select value={frequencyFilter} onChange={(e) => { setFrequencyFilter(e.target.value); setPage(1); }} className={`${inputClass} pl-9`}><option value="">All Frequencies</option>{["Weekly", "Monthly", "Quarterly", "Custom"].map((v) => <option key={v}>{v}</option>)}</select></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Status
          <span className="relative mt-1.5 block"><RefreshCw size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${inputClass} pl-9`}><option value="">All Statuses</option>{["Scheduled", "In Progress", "Due Today", "Overdue", "Completed"].map((v) => <option key={v}>{v}</option>)}</select></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Search Product
          <span className="relative mt-1.5 block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by product name or SKU..." className={`${inputClass} pl-9`} /></span>
        </label>
      </div>

      {notice && <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-800"><span>{notice}</span><button onClick={() => setNotice("")}><X size={14} /></button></div>}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2"><CalendarDays size={19} className="text-blue-600" /><h3 className="text-sm font-extrabold text-slate-900">Cycle Count Schedule</h3></div>
          <div className="flex items-center gap-2"><span className="text-[11px] font-semibold text-slate-500">Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} – {Math.min(page * pageSize, filtered.length)} of {filtered.length}</span><button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-40"><ChevronLeft size={16} /></button><button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-40"><ChevronRight size={16} /></button></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1020px] text-left">
            <thead className="bg-slate-50"><tr>{["Cycle Count ID", "Product", "Warehouse", "Frequency", "Next Count Date", "Assigned To", "Status", "Actions"].map((h) => <th key={h} className="px-3 py-3 text-[10px] font-extrabold text-slate-700">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => (
                <tr key={r.id} className="transition hover:bg-blue-50/30">
                  <td className="px-3 py-2.5"><span className="rounded bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700">{r.id}</span></td>
                  <td className="px-3 py-2.5"><div className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-xl">{r.image}</span><div><p className="text-[11px] font-bold text-slate-800">{r.product}</p><p className="mt-0.5 text-[10px] text-slate-400">SKU: {r.sku}</p></div></div></td>
                  <td className="px-3 py-2.5"><span className="flex items-center gap-1.5 text-[11px] text-slate-700"><Warehouse size={13} className="text-slate-500" />{r.warehouse}</span></td>
                  <td className="px-3 py-2.5"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${r.frequency === "Weekly" ? "bg-blue-50 text-blue-700" : r.frequency === "Monthly" ? "bg-violet-50 text-violet-700" : "bg-cyan-50 text-cyan-700"}`}><CalendarDays size={12} />{r.frequency}</span></td>
                  <td className="px-3 py-2.5"><span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-slate-700"><CalendarDays size={13} />{new Date(`${r.nextDate}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span></td>
                  <td className="px-3 py-2.5"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-[9px] font-bold text-blue-700">{r.initials}</span><span className="whitespace-nowrap text-[11px] font-semibold text-slate-700">{r.assigned}</span></div></td>
                  <td className="px-3 py-2.5"><StatusPill status={r.status} /></td>
                  <td className="px-3 py-2.5"><div className="relative flex items-center gap-2 text-slate-500"><button title="View" onClick={() => { setSelected(r); setModal("view"); }} className="hover:text-blue-700"><Eye size={15} /></button><button title="Edit" onClick={() => openEdit(r)} className="hover:text-blue-700"><Pencil size={14} /></button><button title="More actions" onClick={() => setMenuFor(menuFor === r.id ? null : r.id)} className="hover:text-blue-700"><MoreHorizontal size={17} /></button>{menuFor === r.id && <div className="absolute right-0 top-7 z-20 w-36 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button onClick={() => { setSelected(r); setModal("view"); setMenuFor(null); }} className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-[11px] hover:bg-slate-50"><Eye size={13} />View details</button><button onClick={() => { setSelected(r); setModal("delete"); setMenuFor(null); }} className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-[11px] text-rose-600 hover:bg-rose-50"><Trash2 size={13} />Delete</button></div>}</div></td>
                </tr>
              ))}
              {!visible.length && <tr><td colSpan="8" className="px-4 py-12 text-center text-xs text-slate-500">No cycle count records match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modal === "form" && <Modal title={selected ? "Edit Cycle Count" : "Create Cycle Count"} subtitle="Schedule a recurring product stock verification." onClose={() => setModal("")} wide>
        <form onSubmit={saveRecord} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-[11px] font-bold text-slate-600">Product Name<input required value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="e.g. Milk (1 Ltr)" /></label>
            <label className="text-[11px] font-bold text-slate-600">SKU<input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="e.g. MLK-001" /></label>
            <label className="text-[11px] font-bold text-slate-600">Warehouse<select required value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} className={`${inputClass} mt-1.5`}><option value="">Select Warehouse</option>{["Main Warehouse", "Branch Warehouse", "Cold Storage"].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label className="text-[11px] font-bold text-slate-600">Frequency<select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className={`${inputClass} mt-1.5`}>{["Weekly", "Monthly", "Quarterly", "Custom"].map((v) => <option key={v}>{v}</option>)}</select></label>
            <label className="text-[11px] font-bold text-slate-600">Next Count Date<input required type="date" value={form.nextDate} onChange={(e) => setForm({ ...form, nextDate: e.target.value })} className={`${inputClass} mt-1.5`} /></label>
            <label className="text-[11px] font-bold text-slate-600">Assigned To<input required value={form.assigned} onChange={(e) => setForm({ ...form, assigned: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter employee name" /></label>
            {form.frequency === "Custom" && <label className="text-[11px] font-bold text-slate-600">Repeat Every (Days)<input type="number" min="1" className={`${inputClass} mt-1.5`} placeholder="Enter days" /></label>}
            <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">Notes<textarea rows="2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Add any additional instructions..." /></label>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600">Cancel</button><button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"><Plus size={14} />{selected ? "Save Changes" : "Create Cycle Count"}</button></div>
        </form>
      </Modal>}

      {modal === "view" && selected && <Modal title="Cycle Count Details" subtitle={selected.id} onClose={() => setModal("")}>
        <div className="grid grid-cols-2 gap-4 p-5 text-xs">
          {[["Product", selected.product], ["SKU", selected.sku], ["Warehouse", selected.warehouse], ["Frequency", selected.frequency], ["Next Count Date", selected.nextDate], ["Assigned To", selected.assigned]].map(([k, v]) => <div key={k}><p className="text-[10px] font-semibold uppercase text-slate-400">{k}</p><p className="mt-1 font-bold text-slate-800">{v}</p></div>)}
          <div><p className="text-[10px] font-semibold uppercase text-slate-400">Status</p><div className="mt-1"><StatusPill status={selected.status} /></div></div>
          <div className="col-span-2"><p className="text-[10px] font-semibold uppercase text-slate-400">Notes</p><p className="mt-1 text-slate-700">{selected.notes || "No notes added."}</p></div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-4">
          <button onClick={() => updateStatus("In Progress")} className="rounded-lg bg-blue-600 px-3 py-2 text-[11px] font-bold text-white">Start Count</button>
          <button onClick={() => updateStatus("Completed")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white"><CheckCircle2 size={13} />Mark Completed</button>
        </div>
      </Modal>}

      {modal === "delete" && selected && <Modal title="Delete Cycle Count?" subtitle="This action cannot be undone." onClose={() => setModal("")}>
        <div className="p-5"><p className="text-xs text-slate-600">Are you sure you want to delete <b>{selected.id}</b> for <b>{selected.product}</b>?</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Cancel</button><button onClick={deleteRecord} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white">Delete</button></div></div>
      </Modal>}
    </motion.div>
  );
}
