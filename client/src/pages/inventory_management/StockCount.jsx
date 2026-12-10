import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardCheck, Plus, Search, RefreshCw, AlertTriangle, Eye, Pencil,
  MoreHorizontal, ChevronLeft, ChevronRight, X, Warehouse, CalendarDays,
  CheckCircle2, Hourglass, FileText, Trash2, Layers, User,
} from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const initialRecords = [
  { id: "SC-000126", warehouse: "Main Warehouse", date: "2026-11-29", items: 128, variance: -12, status: "Pending", assigned: "Kishore P", initials: "KP", notes: "" },
  { id: "SC-000125", warehouse: "Chennai Warehouse", date: "2026-11-28", items: 256, variance: 8, status: "In Progress", assigned: "Pavithra V", initials: "PV", notes: "" },
  { id: "SC-000124", warehouse: "Coimbatore Warehouse", date: "2026-11-25", items: 310, variance: 0, status: "Completed", assigned: "Leo M", initials: "LM", notes: "" },
  { id: "SC-000123", warehouse: "Madurai Warehouse", date: "2026-11-22", items: 196, variance: -5, status: "Completed", assigned: "Kishore P", initials: "KP", notes: "" },
  { id: "SC-000122", warehouse: "Main Warehouse", date: "2026-11-20", items: 178, variance: 3, status: "Completed", assigned: "Pavithra V", initials: "PV", notes: "" },
  { id: "SC-000121", warehouse: "Chennai Warehouse", date: "2026-11-18", items: 142, variance: 0, status: "In Progress", assigned: "Leo M", initials: "LM", notes: "" },
  { id: "SC-000120", warehouse: "Main Warehouse", date: "2026-11-15", items: 95, variance: -2, status: "Pending", assigned: "Pavithra V", initials: "PV", notes: "" },
  { id: "SC-000119", warehouse: "Coimbatore Warehouse", date: "2026-11-12", items: 220, variance: 6, status: "Completed", assigned: "Kishore P", initials: "KP", notes: "" },
];

const warehouses = ["Main Warehouse", "Chennai Warehouse", "Coimbatore Warehouse", "Madurai Warehouse"];
const statuses = ["Pending", "In Progress", "Completed"];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
};

function StatusPill({ status }) {
  const Icon = status === "Pending" ? Hourglass : status === "Completed" ? CheckCircle2 : RefreshCw;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[status] || statusStyles.Pending}`}>
      <Icon size={12} />{status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, tone, caption }) {
  const tones = {
    amber: "bg-amber-100 text-amber-700",
    blue: "bg-blue-100 text-blue-700",
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-rose-100 text-rose-700",
  };
  const captions = {
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    red: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="flex min-h-[94px] items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-3 shadow-sm">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={23} /></div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-slate-600">{label}</p>
        <p className="mt-0.5 text-2xl font-extrabold leading-none text-slate-900">{value}</p>
        <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${captions[tone]}`}>{caption}</span>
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
  warehouse: "Main Warehouse",
  date: new Date().toISOString().slice(0, 10),
  items: "0",
  assigned: "",
  status: "Pending",
  notes: "",
};

const formatDate = (value) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export default function StockCount() {
  const [records, setRecords] = useState(initialRecords);
  const [warehouseFilter, setWarehouseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [menuFor, setMenuFor] = useState(null);
  const [notice, setNotice] = useState("");
  const pageSize = 5;

  const filtered = useMemo(() => records.filter((r) => {
    const query = search.trim().toLowerCase();
    return (!warehouseFilter || r.warehouse === warehouseFilter) &&
      (!statusFilter || r.status === statusFilter) &&
      (!dateFrom || r.date >= dateFrom) &&
      (!dateTo || r.date <= dateTo) &&
      [r.id, r.warehouse, r.assigned].some((v) => String(v).toLowerCase().includes(query));
  }), [records, warehouseFilter, statusFilter, dateFrom, dateTo, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const counts = {
    pending: records.filter((r) => r.status === "Pending").length + 4,
    progress: records.filter((r) => r.status === "In Progress").length + 1,
    completed: records.filter((r) => r.status === "Completed").length + 20,
    variance: records.filter((r) => r.variance !== 0).length + 2,
  };

  const openCreate = () => {
    setForm(blankForm);
    setSelected(null);
    setModal("form");
  };

  const openEdit = (record) => {
    setSelected(record);
    setForm({
      warehouse: record.warehouse,
      date: record.date,
      items: String(record.items),
      assigned: record.assigned,
      status: record.status,
      notes: record.notes || "",
    });
    setModal("form");
    setMenuFor(null);
  };

  const saveRecord = (e) => {
    e.preventDefault();
    const initials = form.assigned.trim().split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
    if (selected) {
      setRecords((old) => old.map((r) => r.id === selected.id ? { ...r, ...form, items: Number(form.items), initials } : r));
      setNotice("Stock count updated successfully.");
    } else {
      const nextNumber = Math.max(...records.map((r) => Number(r.id.split("-")[1])), 0) + 1;
      setRecords((old) => [{
        ...form,
        items: Number(form.items),
        variance: 0,
        id: `SC-${String(nextNumber).padStart(6, "0")}`,
        initials,
      }, ...old]);
      setNotice("Stock count created successfully.");
      setPage(1);
    }
    setModal("");
  };

  const deleteRecord = () => {
    setRecords((old) => old.filter((r) => r.id !== selected.id));
    setSelected(null);
    setModal("");
    setNotice("Stock count deleted.");
  };

  const updateStatus = (status) => {
    setRecords((old) => old.map((r) => r.id === selected.id ? { ...r, status } : r));
    setSelected((old) => ({ ...old, status }));
    setNotice(`Stock count marked as ${status}.`);
    setModal("");
  };

  const clearFilters = () => {
    setWarehouseFilter("");
    setStatusFilter("");
    setDateFrom("");
    setDateTo("");
    setSearch("");
    setPage(1);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><ClipboardCheck size={25} /></div>
          <div><h2 className="text-xl font-extrabold text-slate-900">Stock Count</h2><p className="text-xs text-slate-500">Compare physical stock with system quantities.</p></div>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"><Plus size={15} />Start Stock Count</button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Hourglass} label="Pending Counts" value={counts.pending} tone="amber" caption="Awaiting start" />
        <StatCard icon={RefreshCw} label="In Progress" value={counts.progress} tone="blue" caption="Counting" />
        <StatCard icon={CheckCircle2} label="Completed" value={counts.completed} tone="green" caption="This period" />
        <StatCard icon={AlertTriangle} label="Variances" value={counts.variance} tone="red" caption="Requires review" />
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm md:grid-cols-2 xl:grid-cols-4 md:p-4">
        <label className="text-[11px] font-bold text-slate-700">Warehouse
          <span className="relative mt-1.5 block"><Warehouse size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><select value={warehouseFilter} onChange={(e) => { setWarehouseFilter(e.target.value); setPage(1); }} className={`${inputClass} pl-9`}><option value="">All Warehouses</option>{warehouses.map((v) => <option key={v}>{v}</option>)}</select></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Count Status
          <span className="relative mt-1.5 block"><Layers size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`${inputClass} pl-9`}><option value="">All Status</option>{statuses.map((v) => <option key={v}>{v}</option>)}</select></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Count Date
          <span className="mt-1.5 flex items-center gap-1.5"><input aria-label="From date" type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className={inputClass} /><input aria-label="To date" type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className={inputClass} /></span>
        </label>
        <label className="text-[11px] font-bold text-slate-700">Search
          <span className="relative mt-1.5 block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search count ID or warehouse..." className={`${inputClass} pl-9`} /></span>
        </label>
        {(warehouseFilter || statusFilter || dateFrom || dateTo || search) && <button onClick={clearFilters} className="text-left text-[11px] font-bold text-blue-700 hover:underline md:col-span-2 xl:col-span-4">Clear all filters</button>}
      </div>

      {notice && <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-800"><span>{notice}</span><button onClick={() => setNotice("")}><X size={14} /></button></div>}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2"><ClipboardCheck size={18} className="text-blue-600" /><h3 className="text-sm font-extrabold text-slate-900">Stock Count Records</h3></div>
          <span className="text-[11px] font-semibold text-slate-500">Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to {Math.min(page * pageSize, filtered.length)} of {filtered.length} stock counts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-slate-50"><tr>{["#", "Count ID", "Warehouse", "Count Date", "Items", "Variance", "Status", "Assigned To", "Actions"].map((h) => <th key={h} className="px-3 py-3 text-[10px] font-extrabold text-slate-700">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r, index) => (
                <tr key={r.id} className="transition hover:bg-blue-50/30">
                  <td className="px-3 py-3 text-[11px] text-slate-500">{String((page - 1) * pageSize + index + 1).padStart(2, "0")}</td>
                  <td className="px-3 py-3"><span className="rounded bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700">{r.id}</span></td>
                  <td className="px-3 py-3"><span className="flex items-center gap-1.5 text-[11px] text-slate-700"><Warehouse size={13} className="text-slate-500" />{r.warehouse}</span></td>
                  <td className="px-3 py-3"><span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-slate-700"><CalendarDays size={13} className="text-slate-400" />{formatDate(r.date)}</span></td>
                  <td className="px-3 py-3 text-[11px] font-semibold text-slate-700">{r.items}</td>
                  <td className="px-3 py-3"><span className={`inline-flex min-w-9 justify-center rounded-full px-2 py-1 text-[10px] font-bold ${r.variance < 0 ? "bg-rose-50 text-rose-700" : r.variance > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{r.variance > 0 ? `+${r.variance}` : r.variance}</span></td>
                  <td className="px-3 py-3"><StatusPill status={r.status} /></td>
                  <td className="px-3 py-3"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-[9px] font-bold text-violet-700">{r.initials}</span><span className="whitespace-nowrap text-[11px] font-semibold text-slate-700">{r.assigned}</span></div></td>
                  <td className="px-3 py-3"><div className="relative flex items-center gap-2 text-slate-500"><button title="View" onClick={() => { setSelected(r); setModal("view"); }} className="hover:text-blue-700"><Eye size={15} /></button><button title="Edit" onClick={() => openEdit(r)} className="hover:text-blue-700"><Pencil size={14} /></button><button title="More actions" onClick={() => setMenuFor(menuFor === r.id ? null : r.id)} className="hover:text-blue-700"><MoreHorizontal size={17} /></button>{menuFor === r.id && <div className="absolute right-0 top-7 z-20 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"><button onClick={() => { setSelected(r); setModal("view"); setMenuFor(null); }} className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-[11px] hover:bg-slate-50"><Eye size={13} />View details</button><button onClick={() => { setSelected(r); setModal("delete"); setMenuFor(null); }} className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-[11px] text-rose-600 hover:bg-rose-50"><Trash2 size={13} />Delete</button></div>}</div></td>
                </tr>
              ))}
              {!visible.length && <tr><td colSpan="9" className="px-4 py-12 text-center text-xs text-slate-500">No stock count records match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
          <span className="text-[11px] text-slate-500">Page {page} of {totalPages}</span>
          <div className="flex items-center gap-1"><button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-40"><ChevronLeft size={16} /></button>{Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPage(n)} className={`h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold ${page === n ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{n}</button>)}<button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-40"><ChevronRight size={16} /></button></div>
        </div>
      </div>

      {modal === "form" && <Modal title={selected ? "Edit Stock Count" : "Start Stock Count"} subtitle="Create a physical stock verification for a warehouse." onClose={() => setModal("")} wide>
        <form onSubmit={saveRecord} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-[11px] font-bold text-slate-600">Warehouse<select required value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} className={`${inputClass} mt-1.5`}>{warehouses.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label className="text-[11px] font-bold text-slate-600">Count Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`${inputClass} mt-1.5`} /></label>
            <label className="text-[11px] font-bold text-slate-600">Number of Items<input required min="0" type="number" value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Enter item count" /></label>
            <label className="text-[11px] font-bold text-slate-600">Assigned To<input required value={form.assigned} onChange={(e) => setForm({ ...form, assigned: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Employee name" /></label>
            <label className="text-[11px] font-bold text-slate-600">Count Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`${inputClass} mt-1.5`}>{statuses.map((v) => <option key={v}>{v}</option>)}</select></label>
            <label className="text-[11px] font-bold text-slate-600 sm:col-span-2">Notes<textarea rows="3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${inputClass} mt-1.5`} placeholder="Optional notes for this stock count" /></label>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">{selected ? "Save Changes" : "Start Count"}</button></div>
        </form>
      </Modal>}

      {modal === "view" && selected && <Modal title="Stock Count Details" subtitle={selected.id} onClose={() => setModal("")}>
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between"><span className="text-xs text-slate-500">Current status</span><StatusPill status={selected.status} /></div>
          <div className="grid grid-cols-2 gap-3">{[["Warehouse", selected.warehouse], ["Count Date", formatDate(selected.date)], ["Total Items", selected.items], ["Variance", selected.variance > 0 ? `+${selected.variance}` : selected.variance], ["Assigned To", selected.assigned]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-500">{label}</p><p className="mt-1 text-xs font-bold text-slate-800">{value}</p></div>)}</div>
          {selected.notes && <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">{selected.notes}</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">{selected.status !== "In Progress" && <button onClick={() => updateStatus("In Progress")} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50">Mark In Progress</button>}{selected.status !== "Completed" && <button onClick={() => updateStatus("Completed")} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700">Mark Completed</button>}<button onClick={() => openEdit(selected)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700">Edit Count</button></div>
        </div>
      </Modal>}

      {modal === "delete" && selected && <Modal title="Delete Stock Count?" subtitle={`This will remove ${selected.id} from this page.`} onClose={() => setModal("")}>
        <div className="p-5"><p className="text-xs leading-5 text-slate-600">Are you sure you want to delete this stock count record? This action cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><button onClick={() => setModal("")} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Cancel</button><button onClick={deleteRecord} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700">Delete</button></div></div>
      </Modal>}
    </motion.div>
  );
}
