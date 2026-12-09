
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardList,
  Warehouse,
  CalendarDays,
  User,
  Package,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Download,
  Printer,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  History,
} from "lucide-react";

import AuditStatusBadge from "../../components/inventory_audit/AuditStatusBadge";

// Temporary sample audit data
const auditRecords = [
  {
    id: "AUD-00026",
    type: "Full Audit",
    warehouse: "Main Warehouse",
    date: "29 Nov 2026",
    auditedBy: "Kishore K",
    initials: "KS",
    status: "Completed",
    totalProducts: 42,
    countedProducts: 42,
    systemQuantity: 1250,
    physicalQuantity: 1245,
    discrepancy: -5,
    startTime: "09:00 AM",
    endTime: "12:30 PM",
    remarks: "Stock shortage identified during physical verification.",
    products: [
      {
        id: "PRD-001",
        name: "Premium Rice",
        sku: "RIC-001",
        systemQty: 500,
        physicalQty: 498,
      },
      {
        id: "PRD-002",
        name: "Wheat Flour",
        sku: "WHT-002",
        systemQty: 300,
        physicalQty: 300,
      },
      {
        id: "PRD-003",
        name: "Sugar",
        sku: "SUG-003",
        systemQty: 250,
        physicalQty: 247,
      },
      {
        id: "PRD-004",
        name: "Cooking Oil",
        sku: "OIL-004",
        systemQty: 200,
        physicalQty: 200,
      },
    ],
    timeline: [
      {
        title: "Audit Created",
        description: "Audit record created for Main Warehouse.",
        date: "29 Nov 2026",
        time: "08:45 AM",
        status: "completed",
      },
      {
        title: "Physical Counting Started",
        description: "Assigned team started physical stock verification.",
        date: "29 Nov 2026",
        time: "09:00 AM",
        status: "completed",
      },
      {
        title: "Physical Counting Completed",
        description: "All 42 products were counted.",
        date: "29 Nov 2026",
        time: "11:45 AM",
        status: "completed",
      },
      {
        title: "Reconciliation Completed",
        description: "Stock discrepancy of -5 units identified.",
        date: "29 Nov 2026",
        time: "12:30 PM",
        status: "completed",
      },
      {
        title: "Approval Pending",
        description: "Awaiting authorized stock adjustment approval.",
        date: "29 Nov 2026",
        time: "12:45 PM",
        status: "pending",
      },
    ],
  },
  {
    id: "AUD-00025",
    type: "Cycle Count",
    warehouse: "Branch Warehouse",
    date: "27 Nov 2026",
    auditedBy: "Pavithra S",
    initials: "PV",
    status: "Completed",
    totalProducts: 18,
    countedProducts: 18,
    systemQuantity: 640,
    physicalQuantity: 640,
    discrepancy: 0,
    startTime: "10:00 AM",
    endTime: "11:30 AM",
    remarks: "Physical stock matches system quantity.",
    products: [
      {
        id: "PRD-005",
        name: "Product A",
        sku: "SKU-005",
        systemQty: 400,
        physicalQty: 400,
      },
      {
        id: "PRD-006",
        name: "Product B",
        sku: "SKU-006",
        systemQty: 240,
        physicalQty: 240,
      },
    ],
    timeline: [
      {
        title: "Audit Created",
        description: "Cycle count audit created.",
        date: "27 Nov 2026",
        time: "09:45 AM",
        status: "completed",
      },
      {
        title: "Counting Completed",
        description: "All selected products were counted.",
        date: "27 Nov 2026",
        time: "11:30 AM",
        status: "completed",
      },
      {
        title: "Reconciliation Completed",
        description: "No stock discrepancies identified.",
        date: "27 Nov 2026",
        time: "11:45 AM",
        status: "completed",
      },
    ],
  },
  {
    id: "AUD-00024",
    type: "Spot Audit",
    warehouse: "Main Warehouse",
    date: "25 Nov 2026",
    auditedBy: "Leo R",
    initials: "LE",
    status: "In Progress",
    totalProducts: 30,
    countedProducts: 18,
    systemQuantity: 850,
    physicalQuantity: 862,
    discrepancy: 12,
    startTime: "10:00 AM",
    endTime: "Pending",
    remarks: "Excess stock identified. Counting is in progress.",
    products: [
      {
        id: "PRD-007",
        name: "Product C",
        sku: "SKU-007",
        systemQty: 450,
        physicalQty: 462,
      },
      {
        id: "PRD-008",
        name: "Product D",
        sku: "SKU-008",
        systemQty: 400,
        physicalQty: 400,
      },
    ],
    timeline: [
      {
        title: "Audit Created",
        description: "Spot audit created for Main Warehouse.",
        date: "25 Nov 2026",
        time: "09:45 AM",
        status: "completed",
      },
      {
        title: "Physical Counting Started",
        description: "Product verification is in progress.",
        date: "25 Nov 2026",
        time: "10:00 AM",
        status: "completed",
      },
      {
        title: "Counting In Progress",
        description: "18 of 30 products counted.",
        date: "25 Nov 2026",
        time: "11:30 AM",
        status: "pending",
      },
    ],
  },
];

const formatVariance = (systemQty, physicalQty) => {
  const difference = physicalQty - systemQty;

  if (difference > 0) {
    return {
      value: `+${difference}`,
      label: "Excess",
      color: "bg-green-50 text-green-700",
      Icon: ArrowUpRight,
    };
  }

  if (difference < 0) {
    return {
      value: `${difference}`,
      label: "Shortage",
      color: "bg-red-50 text-red-700",
      Icon: ArrowDownRight,
    };
  }

  return {
    value: "0",
    label: "Matched",
    color: "bg-slate-100 text-slate-600",
    Icon: Minus,
  };
};

const AuditDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const audit = auditRecords.find(
    (item) => item.id === id
  );

  if (!audit) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">
        <ClipboardList size={42} className="mb-4 text-slate-300" />

        <h2 className="text-xl font-bold text-slate-800">
          Audit Record Not Found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          The requested audit record could not be found.
        </p>

        <button
          onClick={() => navigate("/audit")}
          className="mt-5 rounded-lg bg-[#1e5fa5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
        >
          Back to Audit Dashboard
        </button>
      </div>
    );
  }

  const progress =
    audit.totalProducts > 0
      ? Math.round(
          (audit.countedProducts / audit.totalProducts) * 100
        )
      : 0;

  const stats = [
    {
      title: "Total Products",
      value: audit.totalProducts,
      icon: Package,
      color: "bg-blue-50 text-[#1e5fa5]",
    },
    {
      title: "Counted Products",
      value: audit.countedProducts,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "System Quantity",
      value: audit.systemQuantity,
      icon: ClipboardList,
      color: "bg-slate-100 text-slate-600",
    },
    {
      title: "Physical Quantity",
      value: audit.physicalQuantity,
      icon: Warehouse,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-5">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/audit")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#1e5fa5]"
          >
            <ArrowLeft size={16} />
            Back to Audit Dashboard
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-bold text-slate-800">
              Audit Details
            </h1>

            <AuditStatusBadge status={audit.status} />
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Detailed audit information and stock verification results.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Printer size={16} />
            Print
          </button>

          <button
            onClick={() => navigate(`/audit/reconciliation`)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e5fa5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#174b85]"
          >
            <ClipboardList size={16} />
            Reconciliation
          </button>
        </div>
      </div>

      {/* Audit Identity */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Audit Reference
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#1e5fa5]">
              {audit.id}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {audit.type} · {audit.warehouse}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-400">Audit Date</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {audit.date}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Audited By</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {audit.auditedBy}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Duration</p>
              <p className="mt-1 text-sm font-semibold text-slate-700">
                {audit.startTime} - {audit.endTime}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value.toLocaleString("en-IN")}
                  </h3>
                </div>

                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress and Discrepancy */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Audit Progress
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Physical stock counting completion
              </p>
            </div>

            <span className="text-xl font-bold text-[#1e5fa5]">
              {progress}%
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#1e5fa5] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>{audit.countedProducts} products counted</span>
            <span>
              {Math.max(
                0,
                audit.totalProducts - audit.countedProducts
              )} remaining
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-800">
            Stock Variance
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Difference between physical and system stock
          </p>

          <div className="mt-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">
                Total Discrepancy
              </p>

              <h3
                className={`mt-1 text-3xl font-bold ${
                  audit.discrepancy < 0
                    ? "text-red-600"
                    : audit.discrepancy > 0
                    ? "text-green-600"
                    : "text-slate-700"
                }`}
              >
                {audit.discrepancy > 0 ? "+" : ""}
                {audit.discrepancy}
              </h3>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Product Verification Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-800">
            Product Verification Details
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            System stock compared with physically counted quantities.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">System Qty</th>
                <th className="px-5 py-4">Physical Qty</th>
                <th className="px-5 py-4">Variance</th>
                <th className="px-5 py-4">Result</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {audit.products.map((product) => {
                const variance = formatVariance(
                  product.systemQty,
                  product.physicalQty
                );

                const Icon = variance.Icon;

                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-blue-50/40"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {product.name}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {product.sku}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {product.systemQty}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {product.physicalQty}
                    </td>

                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${variance.color}`}>
                        <Icon size={14} />
                        {variance.value}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        product.physicalQty === product.systemQty
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {variance.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Remarks */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <FileText size={19} className="text-[#1e5fa5]" />
          <h2 className="text-base font-bold text-slate-800">
            Audit Remarks
          </h2>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {audit.remarks || "No remarks added."}
        </p>
      </div>

      {/* Audit Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <History size={20} className="text-[#1e5fa5]" />
          <h2 className="text-base font-bold text-slate-800">
            Audit Activity Timeline
          </h2>
        </div>

        <div className="space-y-5">
          {audit.timeline.map((item, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  item.status === "completed"
                    ? "bg-green-50 text-green-600"
                    : "bg-amber-50 text-amber-600"
                }`}>
                  {item.status === "completed" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Clock3 size={18} />
                  )}
                </div>

                {index !== audit.timeline.length - 1 && (
                  <div className="mt-2 min-h-8 w-px flex-1 bg-slate-200" />
                )}
              </div>

              <div className="min-w-0 flex-1 pb-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </h3>

                  <span className="text-xs text-slate-400">
                    {item.date} · {item.time}
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stock Control Warning */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <ShieldCheck
          size={20}
          className="mt-0.5 shrink-0 text-[#1e5fa5]"
        />

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Stock Adjustment Control
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-600">
            The quantities displayed here are audit verification results.
            They do not directly modify inventory. Any stock correction
            must pass through the reconciliation and authorized approval
            workflow.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuditDetails;
