const adminRoles = ["admin", "administrator", "md", "md / admin", "managing director"];

export const isAdministrator = (user) =>
  adminRoles.includes(user?.role?.trim().toLowerCase());

export const getRoleHomePath = (user) => {
  switch (user?.role) {
    case "Inventory Executive":
      return "/executive/inventory-executive-dashboard";
    case "Billing Executive":
      return "/executive/billing";
    case "Purchase Executive":
      return "/purchase-orders";
    default:
      return "/dashboard";
  }
};

export const getModuleForPath = (pathname) => {
  if (
    pathname === "/dashboard" ||
    pathname === "/notifications" ||
    pathname.startsWith("/executive/")
  ) return "Dashboard";
  if (pathname.startsWith("/products") || pathname.startsWith("/warranty")) {
    return "Product Management";
  }
  if (
    pathname.startsWith("/stock") ||
    pathname.startsWith("/warehouses") ||
    pathname.startsWith("/product-history") ||
    pathname.startsWith("/customer-return") ||
    pathname.startsWith("/supplier-return")
  ) return "Stock Management";
  if (pathname.startsWith("/manual-adjustment")) return "Inventory Maintenance";
  if (pathname.startsWith("/physical-audit")) return "Inventory Audit";
  if (pathname.startsWith("/purchase-orders") || pathname.startsWith("/add-order")) {
    return "Purchase Orders";
  }
  if (pathname.startsWith("/vendors") || pathname.startsWith("/suppliers")) {
    return "Vendors & Procurement";
  }
  if (pathname.startsWith("/customers") || pathname.startsWith("/orders")) {
    return "Customer & Order Management";
  }
  if (pathname.startsWith("/inventory-maintenance")) return "Inventory Maintenance";
  if (pathname.startsWith("/audit")) return "Inventory Audit";
  if (pathname.startsWith("/reports")) return "Reports & Analytics";
  if (pathname.startsWith("/users")) return "User & Role Management";
  return null;
};

export const canOpenRoleDashboard = (user, pathname) => {
  if (isAdministrator(user)) return true;
  if (pathname === "/executive/inventory-executive-dashboard") {
    return user?.role === "Inventory Executive";
  }
  if (pathname === "/executive/billing") {
    return user?.role === "Billing Executive";
  }
  return true;
};
