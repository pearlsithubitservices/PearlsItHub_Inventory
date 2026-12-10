
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './context/AuthContext';

import Products from './pages/product_management/Products';
import Stock from './pages/stock_management/Stock';
import PurchaseOrders from './pages/purchase_management/PurchaseOrders';
import AddOrder from './pages/purchase_management/AddOrder';
import Vendors from './pages/vendor_management/Vendors';
import Suppliers from './pages/vendor_management/Suppliers';
import Customers from './pages/customer_management/Customers';
import Orders from './pages/order_management/Orders';
import ProductHistory from './pages/product_management/ProductHistory';
import InventoryMaintenance from './pages/inventory_management/InventoryMaintenance.jsx';
import CycleCount from './pages/inventory_management/CycleCount.jsx';
import StockCount from './pages/inventory_management/StockCount.jsx';

import StockInForm from './pages/product_management/StockInForm';
import StockOutForm from './pages/product_management/StockOutForm';
import StockTransferForm from './pages/product_management/StockTransferForm';
import CustomerReturnForm from './pages/product_management/CustomerReturnForm';
import SupplierReturnForm from './pages/product_management/SupplierReturnForm';
import ManualAdjustmentForm from './pages/product_management/ManualAdjustmentForm';
import PhysicalAuditForm from './pages/product_management/PhysicalAuditForm';
import Warranty from './pages/product_management/Warranty';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Reports from './pages/reports/Reports';
import UsersPage from './pages/user_management/Users';
import Layout from './components/common/Layout';

import { FileQuestion } from 'lucide-react';

import InventoryExecutiveDashboard from './pages/dashboards/InventoryExecutiveDashboard';
import BillingExecutiveDashboard from './pages/dashboards/BillingExecutiveDashboard';

import NewBill from './pages/billing/NewBill';
import BillsList from './pages/billing/BillsList';
import BillDetails from './pages/billing/BillDetails';
import Returns from './pages/billing/Returns';
import Payments from './pages/billing/Payments';
import BillingCustomers from './pages/billing/Customers';
import ScanAndBill from './pages/billing/ScanAndBill';

const Placeholder = ({ title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="h-full flex flex-col items-center justify-center min-h-[60vh]"
  >
    <motion.div
      animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#0a57c4]/10 to-[#1e5fa5]/20 flex items-center justify-center mb-6 border border-[#1e5fa5]/20 shadow-lg"
    >
      <Icon size={52} className="text-[#1e5fa5]" />
    </motion.div>

    <h2 className="text-3xl font-extrabold text-slate-800 mb-3 tracking-tight">
      {title}
    </h2>

    <p className="text-slate-500 text-lg max-w-md text-center font-medium">
      {description}
    </p>

    <div className="mt-8 flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
      <span className="text-2xl">🚧</span>
      <p className="text-sm font-semibold text-amber-700">
        Coming Soon — Design will be updated later
      </p>
    </div>
  </motion.div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#1e5fa5] border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
};

const ModuleProtectedRoute = ({ module, children }) => {
  const { user } = useAuth();

  const isAdministrator = ['Admin', 'Administrator'].includes(user?.role);

  const hasAccess =
    module === 'User & Role Management'
      ? isAdministrator
      : isAdministrator ||
        user?.permissions?.some(
          (permission) =>
            permission.module === module &&
            permission.actions?.includes('View'),
        );

  return hasAccess ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Main Dashboard */}
          <Route
            path="dashboard"
            element={
              <ModuleProtectedRoute module="Dashboard">
                <Dashboard />
              </ModuleProtectedRoute>
            }
          />

          {/* Executive Dashboards */}
          <Route
            path="executive/inventory-executive-dashboard"
            element={<InventoryExecutiveDashboard />}
          />

          <Route
            path="executive/billing"
            element={<BillingExecutiveDashboard />}
          />

          {/* Billing Module */}
          <Route path="billing/new" element={<NewBill />} />
          <Route path="billing/bills" element={<BillsList />} />
          <Route path="billing/bills/:id" element={<BillDetails />} />
          <Route path="billing/returns" element={<Returns />} />
          <Route path="billing/payments" element={<Payments />} />
          <Route path="billing/customers" element={<BillingCustomers />} />
          <Route path="billing/scan" element={<ScanAndBill />} />

          {/* Product and Stock Management */}
          <Route
            path="products"
            element={
              <ModuleProtectedRoute module="Product Management">
                <Products />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="stock"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <Stock />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="product-history"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <ProductHistory />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="product-history/:id"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <ProductHistory />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="stock-in/new"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <StockInForm />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="stock-out/new"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <StockOutForm />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="stock-transfer/new"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <StockTransferForm />
              </ModuleProtectedRoute>
            }
          />

          {/* Returns and Adjustments */}
          <Route
            path="customer-return/new"
            element={
              <ModuleProtectedRoute module="Customer & Order Management">
                <CustomerReturnForm />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="supplier-return/new"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <SupplierReturnForm />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="manual-adjustment/new"
            element={
              <ModuleProtectedRoute module="Stock Management">
                <ManualAdjustmentForm />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="physical-audit/new"
            element={
              <ModuleProtectedRoute module="Inventory Audit">
                <PhysicalAuditForm />
              </ModuleProtectedRoute>
            }
          />

          {/* Purchase Management */}
          <Route
            path="purchase-orders"
            element={
              <ModuleProtectedRoute module="Purchase Orders">
                <PurchaseOrders />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="add-order"
            element={
              <ModuleProtectedRoute module="Purchase Orders">
                <AddOrder />
              </ModuleProtectedRoute>
            }
          />

          {/* Vendor Management */}
          <Route
            path="vendors"
            element={
              <ModuleProtectedRoute module="Vendors & Procurement">
                <Vendors />
              </ModuleProtectedRoute>
            }
          />

          {/* Inventory Maintenance */}
          <Route
            path="inventory-maintenance"
            element={
              <ModuleProtectedRoute module="Inventory Maintenance">
                <InventoryMaintenance />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="inventory-maintenance/cycle-count"
            element={
              <ModuleProtectedRoute module="Inventory Maintenance">
                <Navigate to="/inventory-maintenance?tab=cycle-count" replace />
              </ModuleProtectedRoute>
            }
          />

          <Route
            path="inventory-maintenance/stock-count"
            element={
              <ModuleProtectedRoute module="Inventory Maintenance">
                <Navigate to="/inventory-maintenance?tab=stock-count" replace />
              </ModuleProtectedRoute>
            }
          />

          {/* Warranty */}
          <Route
            path="warranty"
            element={
              <ModuleProtectedRoute module="Product Management">
                <Warranty />
              </ModuleProtectedRoute>
            }
          />

          {/* Audit */}
          <Route
            path="audit"
            element={
              <ModuleProtectedRoute module="Inventory Audit">
                <Placeholder
                  title="Inventory Audit"
                  description="Comprehensive audit trails and reconciliation reports."
                  icon={FileQuestion}
                />
              </ModuleProtectedRoute>
            }
          />

          {/* Reports */}
          <Route
            path="reports"
            element={
              <ModuleProtectedRoute module="Reports & Analytics">
                <Reports />
              </ModuleProtectedRoute>
            }
          />

          {/* Notifications */}
          <Route
            path="notifications"
            element={
              <ModuleProtectedRoute module="Dashboard">
                <Placeholder
                  title="Notifications & Alerts"
                  description="Low stock alerts, expirations, and system notifications."
                  icon={FileQuestion}
                />
              </ModuleProtectedRoute>
            }
          />

          {/* User Management */}
          <Route
            path="users"
            element={
              <ModuleProtectedRoute module="User & Role Management">
                <UsersPage />
              </ModuleProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
