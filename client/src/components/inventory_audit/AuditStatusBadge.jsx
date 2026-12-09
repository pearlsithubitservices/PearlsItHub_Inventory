
import React from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  CircleDashed,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const statusConfig = {
  Completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-green-50 text-green-700 border-green-200",
    iconColor: "text-green-600",
  },

  "In Progress": {
    label: "In Progress",
    icon: Clock,
    className: "bg-blue-50 text-blue-700 border-blue-200",
    iconColor: "text-blue-600",
  },

  Discrepancy: {
    label: "Discrepancy",
    icon: AlertTriangle,
    className: "bg-red-50 text-red-700 border-red-200",
    iconColor: "text-red-600",
  },

  Pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-amber-50 text-amber-700 border-amber-200",
    iconColor: "text-amber-600",
  },

  Draft: {
    label: "Draft",
    icon: FileText,
    className: "bg-slate-50 text-slate-600 border-slate-200",
    iconColor: "text-slate-500",
  },

  Approved: {
    label: "Approved",
    icon: ShieldCheck,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconColor: "text-emerald-600",
  },

  Rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "bg-rose-50 text-rose-700 border-rose-200",
    iconColor: "text-rose-600",
  },
};

const AuditStatusBadge = ({
  status = "Pending",
  size = "default",
  showIcon = true,
  className = "",
}) => {
  const config = statusConfig[status] || {
    label: status || "Unknown",
    icon: CircleDashed,
    className: "bg-gray-50 text-gray-600 border-gray-200",
    iconColor: "text-gray-500",
  };

  const Icon = config.icon;

  const sizeClasses =
    size === "sm"
      ? "px-2 py-1 text-[10px]"
      : size === "lg"
      ? "px-4 py-2 text-sm"
      : "px-3 py-1.5 text-xs";

  const iconSize =
    size === "sm" ? 12 : size === "lg" ? 16 : 14;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold ${config.className} ${sizeClasses} ${className}`}
    >
      {showIcon && (
        <Icon
          size={iconSize}
          className={config.iconColor}
          strokeWidth={2.2}
        />
      )}

      {config.label}
    </span>
  );
};

export default AuditStatusBadge;
