
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Plus,
  Search,
  RotateCcw,
  Eye,
  Scale,
  ShieldCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

import AuditStatusBadge from "../../components/inventory_audit/AuditStatusBadge";

// Temporary sample data
const initialAudits = [
  {
    id: "AUD-00026",
    type: "Full Audit",
    warehouse: "Main Warehouse",
    date: "2026-11-29",
    auditedBy: "Kishore K",
    discrepancy: -5,
    status: "Completed",
    products: 42,
  },
  {
    id: "AUD-00025",
    type: "Cycle Count",
    warehouse: "Branch Warehouse",
    date: "2026-11-27",
    auditedBy: "Pavithra S",
    discrepancy: 0,
    status: "Completed",
    products: 18,
  },
  {
    id: "AUD-00024",
    type: "Spot Audit",
    warehouse: "Main Warehouse",
    date: "2026-11-25",
    auditedBy: "Leo R",
    discrepancy: 12,
    status: "In Progress",
    products: 30,
  },
  {
    id: "AUD-00023",
    type: "Full Audit",
    warehouse: "Cold Storage",
    date: "2026-11-20",
    auditedBy: "Kishore K",
    discrepancy: -8,
    status: "Completed",
    products: 55,
  },
  {
    id: "AUD-00022",
    type: "Cycle Count",
    warehouse: "Main Warehouse",
    date: "2026-11-15",
    auditedBy: "Pavithra S",
    discrepancy: 3,
    status: "Discrepancy",
    products: 24,
  },
  {
    id: "AUD-00021",
    type: "Spot Audit",
    warehouse: "Branch Warehouse",
    date: "2026-11-12",
    auditedBy: "Leo R",
    discrepancy: 0,
    status: "Pending",
    products: 16,
  },
  {
    id: "AUD-00020",
    type: "Full Audit",
    warehouse: "Cold Storage",
    date: "2026-11-10",
    auditedBy: "Kishore K",
    discrepancy: -2,
    status: "Approved",
    products: 38,
  },
];

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AuditList = () => {
  const navigate = useNavigate();

  const [audits] = useState(initialAudits);

  const [search, setSearch] = useState("");
  const [warehouse, setWarehouse] = useState("All");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 5;

  const clearFilters = () => {
    setSearch("");
    setWarehouse("All");
    setStatus("All");
    setType("All");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  const filteredAudits = useMemo(() => {
    const query = search.toLowerCase().trim();

    return audits.filter((audit) => {
      const matchesSearch =
        !query ||
        audit.id.toLowerCase().includes(query) ||
        audit.warehouse.toLowerCase().includes(query) ||
        audit.auditedBy.toLowerCase().includes(query);

      const matchesWarehouse =
        warehouse === "All" || audit.warehouse === warehouse;

      const matchesStatus =
        status === "All" || audit.status === status;

      const matchesType =
        type === "All" || audit.type === type;

      const matchesFromDate =
        !fromDate || audit.date >= fromDate;

      const matchesToDate =
        !toDate || audit.date <= toDate;

      return (
        matchesSearch &&
        matchesWarehouse &&
        matchesStatus &&
        matchesType &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [audits, search, warehouse, status, type, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAudits.length / recordsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedAudits = filteredAudits.slice(
    (safePage - 1) * recordsPerPage,
    safePage * recordsPerPage
  );

  const stats = [
    {
      label: "Total Audits",
      value: audits.length,
      color: "text-[#1e5fa5]",
      bg: "bg-blue-50",
    },
    {
      label: "Completed",
      value: audits.filter((a) => a.status === "Completed").length,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "In Progress",
      value: audits.filter((a) => a.status === "In Progress").length,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Discrepancies",
      value: audits.filter((a) => a.status === "Discrepancy").length,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#1e5fa5] focus:ring-2 focus:ring-blue-100";

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList size={23} className="text-[#1e5fa5]" />
            <h1 className="text-xl font-bold text-slate-800">
              Audit List
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            View, search and manage all inventory audit records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/audit")}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => navigate("/audit/create")}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e5fa5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#174b85]"
          >
            <Plus size={17} />
            Create Audit
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {stat.label}
            </p>

            <div className="mt-2 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <div className={`rounded-lg p-2.5 ${stat.bg} ${stat.color}`}>
                <ClipboardList size={21} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <button
          onClick={() => navigate("/audit")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          Dashboard
        </button>

        <button className="rounded-lg bg-[#1e5fa5] px-4 py-2 text-sm font-semibold text-white">
          Audit List
        </button>

        <button
          onClick={() => navigate("/audit/reconciliation")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          Reconciliation
        </button>

        <button
          onClick={() => navigate("/audit/approval")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          Approval
        </button>

        <button
          onClick={() => navigate("/audit/reports")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          Reports
        </button>

        <button
          onClick={() => navigate("/audit/settings")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
        >
          Settings
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-[#1e5fa5]" />
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Search & Filters
              </h2>
              <p className="text-xs text-slate-500">
                Find audit records using different criteria.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
          >
            <RotateCcw size={14} />
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">

          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search Audit ID, warehouse..."
              className={`${inputClass} pl-9`}
            />
          </div>

          {/* Warehouse */}
          <select
            value={warehouse}
            onChange={(e) => {
              setWarehouse(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Warehouses</option>
            <option value="Main Warehouse">Main Warehouse</option>
            <option value="Branch Warehouse">Branch Warehouse</option>
            <option value="Cold Storage">Cold Storage</option>
          </select>

          {/* Status */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Status</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Discrepancy">Discrepancy</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Audit Type */}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Audit Types</option>
            <option value="Full Audit">Full Audit</option>
            <option value="Cycle Count">Cycle Count</option>
            <option value="Spot Audit">Spot Audit</option>
          </select>

          {/* From Date */}
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
            title="From Date"
          />

          {/* To Date */}
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
            title="To Date"
          />
        </div>
      </div>

      {/* Audit Records */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              All Audit Records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Complete list of inventory audit activities.
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1e5fa5]">
            {filteredAudits.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Audit ID</th>
                <th className="px-5 py-4">Audit Type</th>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Audit Date</th>
                <th className="px-5 py-4">Audited By</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Variance</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {paginatedAudits.length > 0 ? (
                paginatedAudits.map((audit, index) => (
                  <tr
                    key={audit.id}
                    className="transition hover:bg-blue-50/40"
                  >
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {(safePage - 1) * recordsPerPage + index + 1}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#1e5fa5]">
                      {audit.id}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {audit.type}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {audit.warehouse}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {formatDate(audit.date)}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {audit.auditedBy}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {audit.products}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                          audit.discrepancy < 0
                            ? "bg-red-50 text-red-700"
                            : audit.discrepancy > 0
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {audit.discrepancy > 0 ? "+" : ""}
                        {audit.discrepancy}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <AuditStatusBadge status={audit.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1">

                        <button
                          type="button"
                          title="View Details"
                          onClick={() =>
                            navigate(`/audit/${audit.id}`)
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-[#1e5fa5]"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Reconciliation"
                          onClick={() =>
                            navigate("/audit/reconciliation")
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-[#1e5fa5]"
                        >
                          <Scale size={17} />
                        </button>

                        <button
                          type="button"
                          title="Approval"
                          onClick={() =>
                            navigate("/audit/approval")
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-[#1e5fa5]"
                        >
                          <ShieldCheck size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="px-5 py-16 text-center">
                    <ClipboardList
                      size={34}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <h3 className="font-semibold text-slate-700">
                      No Audit Records Found
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Try changing your filters or search criteria.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredAudits.length === 0
                ? 0
                : (safePage - 1) * recordsPerPage + 1}
              {" "}–{" "}
              {Math.min(safePage * recordsPerPage, filteredAudits.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-800">
              {filteredAudits.length}
            </span>{" "}
            records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(safePage - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="rounded-lg bg-[#1e5fa5] px-4 py-2 text-xs font-semibold text-white">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditList;
