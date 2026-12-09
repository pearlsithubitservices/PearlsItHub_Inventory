
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  List,
  Scale,
  ShieldCheck,
  FileBarChart,
  Settings,
  Plus,
} from "lucide-react";

import AuditStats from "../../components/inventory_audit/AuditStats";
import AuditFilters from "../../components/inventory_audit/AuditFilters";
import AuditTable from "../../components/inventory_audit/AuditTable";

// Temporary sample data - replace with API data later
const auditData = [
  {
    id: "AUD-00026",
    type: "Full Audit",
    warehouse: "Main Warehouse",
    date: "29 Nov 2026",
    auditedBy: "Kishore K",
    initials: "KS",
    discrepancy: -5,
    status: "Completed",
  },
  {
    id: "AUD-00025",
    type: "Cycle Count",
    warehouse: "Branch Warehouse",
    date: "27 Nov 2026",
    auditedBy: "Pavithra S",
    initials: "PV",
    discrepancy: 0,
    status: "Completed",
  },
  {
    id: "AUD-00024",
    type: "Spot Audit",
    warehouse: "Main Warehouse",
    date: "25 Nov 2026",
    auditedBy: "Leo R",
    initials: "LE",
    discrepancy: 12,
    status: "In Progress",
  },
  {
    id: "AUD-00023",
    type: "Full Audit",
    warehouse: "Cold Storage",
    date: "20 Nov 2026",
    auditedBy: "Kishore K",
    initials: "KS",
    discrepancy: -8,
    status: "Completed",
  },
  {
    id: "AUD-00022",
    type: "Cycle Count",
    warehouse: "Main Warehouse",
    date: "15 Nov 2026",
    auditedBy: "Pavithra S",
    initials: "PV",
    discrepancy: 3,
    status: "Discrepancy",
  },
];

const tabs = [
  {
    label: "Dashboard",
    icon: ClipboardList,
    path: "/audit",
  },
  {
    label: "Audit List",
    icon: List,
    path: "/audit/list",
  },
  {
    label: "Reconciliation",
    icon: Scale,
    path: "/audit/reconciliation",
  },
  {
    label: "Approval",
    icon: ShieldCheck,
    path: "/audit/approval",
  },
  {
    label: "Reports",
    icon: FileBarChart,
    path: "/audit/reports",
  },
  {
    label: "Settings",
    icon: Settings,
    path: "/audit/settings",
  },
];

const InventoryAudit = () => {
  const navigate = useNavigate();

  // Filter states
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 5;

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setWarehouseFilter("All");
    setStatusFilter("All");
    setTypeFilter("All");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  const convertAuditDate = (dateString) => {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Filter records
  const filteredAudits = useMemo(() => {
    return auditData.filter((audit) => {
      const query = search.toLowerCase().trim();

      const searchMatch =
        !query ||
        audit.id.toLowerCase().includes(query) ||
        audit.warehouse.toLowerCase().includes(query) ||
        audit.auditedBy.toLowerCase().includes(query) ||
        audit.type.toLowerCase().includes(query);

      const warehouseMatch =
        warehouseFilter === "All" ||
        audit.warehouse === warehouseFilter;

      const statusMatch =
        statusFilter === "All" ||
        audit.status === statusFilter;

      const typeMatch =
        typeFilter === "All" ||
        audit.type === typeFilter;

      const auditDate = convertAuditDate(audit.date);

      const startMatch = !startDate || auditDate >= startDate;
      const endMatch = !endDate || auditDate <= endDate;

      return (
        searchMatch &&
        warehouseMatch &&
        statusMatch &&
        typeMatch &&
        startMatch &&
        endMatch
      );
    });
  }, [
    search,
    warehouseFilter,
    statusFilter,
    typeFilter,
    startDate,
    endDate,
  ]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredAudits.length / recordsPerPage)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedAudits = filteredAudits.slice(
    (safeCurrentPage - 1) * recordsPerPage,
    safeCurrentPage * recordsPerPage
  );

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList
              size={23}
              className="text-[#1e5fa5]"
            />

            <h1 className="text-xl font-bold text-slate-800">
              Inventory Audit
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor physical stock verification, discrepancies and audit activities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/audit/create")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#174b85]"
        >
          <Plus size={17} />
          Create Audit
        </button>
      </div>

      {/* Statistics */}
      <AuditStats audits={auditData} />

      {/* Navigation */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
        <div className="flex min-w-max items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.path === "/audit";

            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => navigate(tab.path)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#1e5fa5] text-white shadow-sm"
                    : "text-slate-600 hover:bg-blue-50 hover:text-[#1e5fa5]"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <AuditFilters
        search={search}
        setSearch={handleFilterChange(setSearch)}
        warehouseFilter={warehouseFilter}
        setWarehouseFilter={handleFilterChange(setWarehouseFilter)}
        statusFilter={statusFilter}
        setStatusFilter={handleFilterChange(setStatusFilter)}
        typeFilter={typeFilter}
        setTypeFilter={handleFilterChange(setTypeFilter)}
        startDate={startDate}
        setStartDate={handleFilterChange(setStartDate)}
        endDate={endDate}
        setEndDate={handleFilterChange(setEndDate)}
        onClearFilters={clearFilters}
      />

      {/* Audit Table */}
      <AuditTable
        audits={paginatedAudits}
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        recordsPerPage={recordsPerPage}
        totalRecords={filteredAudits.length}
        onPageChange={setCurrentPage}
        onViewAudit={(audit) =>
          navigate(`/audit/${audit.id}`)
        }
        onViewReconciliation={() =>
          navigate("/audit/reconciliation")
        }
        onViewApproval={() =>
          navigate("/audit/approval")
        }
      />

      {/* Stock Control Note */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <ShieldCheck
          size={20}
          className="mt-0.5 shrink-0 text-[#1e5fa5]"
        />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Inventory Stock Control
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-600">
            Physical stock counting does not directly modify inventory.
            Stock adjustments must be recorded only after reconciliation
            and authorized approval.
          </p>
        </div>
      </div>

    </div>
  );
};

export default InventoryAudit;
