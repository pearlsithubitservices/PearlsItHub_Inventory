
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "./context/AuthContext";

import Products from "./pages/product_management/Products";
import Stock from "./pages/stock_management/Stock";
import WarehouseManagement from "./pages/warehouse_management/WarehouseManagement";

import PurchaseOrders from "./pages/purchase_management/PurchaseOrders";
import AddOrder from "./pages/purchase_management/AddOrder";

import Vendors from "./pages/vendor_management/Vendors";
import Suppliers from "./pages/vendor_management/Suppliers";
import Customers from "./pages/customer_management/Customers";
import Orders from "./pages/order_management/Orders";

import ProductHistory from "./pages/product_management/ProductHistory";
import StockInForm from "./pages/product_management/StockInForm";
import StockOutForm from "./pages/product_management/StockOutForm";
import StockTransferForm from "./pages/product_management/StockTransferForm";
import CustomerReturnForm from "./pages/product_management/CustomerReturnForm";
import SupplierReturnForm from "./pages/product_management/SupplierReturnForm";
import ManualAdjustmentForm from "./pages/product_management/ManualAdjustmentForm";
import PhysicalAuditForm from "./pages/product_management/PhysicalAuditForm";
import Warranty from "./pages/product_management/Warranty";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";

import Layout from "./components/common/Layout";

import { FileQuestion } from "lucide-react";

// Inventory Audit Pages
import InventoryAudit from "./pages/inventory_audit/InventoryAudit";
import AuditList from "./pages/inventory_audit/AuditList";
import CreateAudit from "./pages/inventory_audit/CreateAudit";
import AuditDetails from "./pages/inventory_audit/AuditDetails";
import AuditReconciliation from "./pages/inventory_audit/AuditReconciliation";
import AuditApproval from "./pages/inventory_audit/AuditApproval";
import AuditReports from "./pages/inventory_audit/AuditReports";
import AuditSettings from "./pages/inventory_audit/AuditSettings";

// Placeholder Component
const Placeholder = ({ title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="flex min-h-[60vh] h-full flex-col items-center justify-center"
  >
    <motion.div
      animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="mb-6 flex h-28 w-28 items-center justify-center rounded-3xl border border-[#1e5fa5]/20 bg-gradient-to-br from-[#0a57c4]/10 to-[#1e5fa5]/20 shadow-lg"
    >
      <Icon size={52} className="text-[#1e5fa5]" />
    </motion.div>

    <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-slate-800">
      {title}
    </h2>

    <p className="max-w-md text-center text-lg font-medium text-slate-500">
      {description}
    </p>

    <div className="mt-8 flex items-center gap-2 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-2.5">
      <span className="text-2xl">🚧</span>
      <p className="text-sm font-semibold text-amber-700">
        Coming Soon — Design will be updated later
      </p>
    </div>
  </motion.div>
);

// Protected Route
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#1e5fa5] border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Main App
export default function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Application Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />

          <Route path="dashboard" element={<Dashboard />} />

          {/* Product Management */}
          <Route path="products" element={<Products />} />

          {/* Stock Management */}
          <Route path="stock" element={<Stock />} />

          {/* Warehouse Management */}
          <Route
            path="warehouses"
            element={<WarehouseManagement />}
          />

          {/* Product Movement History */}
          <Route
            path="product-history"
            element={<ProductHistory />}
          />

          <Route
            path="product-history/:id"
            element={<ProductHistory />}
          />

          {/* Stock Transactions */}
          <Route
            path="stock-in/new"
            element={<StockInForm />}
          />

          <Route
            path="stock-out/new"
            element={<StockOutForm />}
          />

          <Route
            path="stock-transfer/new"
            element={<StockTransferForm />}
          />

          <Route
            path="customer-return/new"
            element={<CustomerReturnForm />}
          />

          <Route
            path="supplier-return/new"
            element={<SupplierReturnForm />}
          />

          <Route
            path="manual-adjustment/new"
            element={<ManualAdjustmentForm />}
          />

          <Route
            path="physical-audit/new"
            element={<PhysicalAuditForm />}
          />

          {/* Purchase Management */}
          <Route
            path="purchase-orders"
            element={<PurchaseOrders />}
          />

          <Route
            path="add-order"
            element={<AddOrder />}
          />

          {/* Vendor Management */}
          <Route path="vendors" element={<Vendors />} />
          <Route path="suppliers" element={<Suppliers />} />

          {/* Customer Management */}
          <Route path="customers" element={<Customers />} />

          {/* Order Management */}
          <Route path="orders" element={<Orders />} />

          {/* Inventory Maintenance */}
          <Route
            path="inventory-maintenance"
            element={
              <Placeholder
                title="Inventory Maintenance"
                description="Stock counts, cycle counts, and inventory adjustments."
                icon={FileQuestion}
              />
            }
          />

          {/* Warranty Tracking */}
          <Route path="warranty" element={<Warranty />} />

          {/* Inventory Audit Module */}
          <Route
            path="audit"
            element={<InventoryAudit />}
          />

          <Route
            path="audit/list"
            element={<AuditList />}
          />

          <Route
            path="audit/create"
            element={<CreateAudit />}
          />

          <Route
            path="audit/reconciliation"
            element={<AuditReconciliation />}
          />

          <Route
            path="audit/approval"
            element={<AuditApproval />}
          />

          <Route
            path="audit/reports"
            element={<AuditReports />}
          />

          <Route
            path="audit/settings"
            element={<AuditSettings />}
          />

          <Route
            path="audit/:id"
            element={<AuditDetails />}
          />

          {/* Reports & Analytics */}
          <Route
            path="reports"
            element={
              <Placeholder
                title="Reports & Analytics"
                description="Advanced reporting, business intelligence, and custom dashboards."
                icon={FileQuestion}
              />
            }
          />

          {/* Notifications */}
          <Route
            path="notifications"
            element={
              <Placeholder
                title="Notifications & Alerts"
                description="Low stock alerts, expirations, and system notifications."
                icon={FileQuestion}
              />
            }
          />

          {/* User Management */}
          <Route
            path="users"
            element={
              <Placeholder
                title="User & Role Management"
                description="Manage users, roles, permissions, and access control."
                icon={FileQuestion}
              />
            }
          />
        </Route>

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </AnimatePresence>
  );
}
