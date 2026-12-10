import { Navigate } from "react-router-dom";

export default function CycleCount() {
  return <Navigate to="/inventory-maintenance?tab=cycle-count" replace />;
}
