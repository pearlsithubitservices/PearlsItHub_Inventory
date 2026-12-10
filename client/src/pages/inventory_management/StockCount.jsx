import { Navigate } from "react-router-dom";

export default function StockCount() {
  return <Navigate to="/inventory-maintenance?tab=stock-count" replace />;
}
