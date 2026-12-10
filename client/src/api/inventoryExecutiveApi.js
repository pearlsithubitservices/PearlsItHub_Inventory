
import { analyticsAPI } from "./index";
import api from "./index";
// API functions used by the Inventory Executive Dashboard.
export const inventoryExecutiveApi = {
  getStockOverview: () => analyticsAPI.getStockOverview(),

  getStockMovements: (params = {}) =>
    analyticsAPI.getStockMovement(params),

  getLowStockItems: () =>
    analyticsAPI.getLowStockAlerts(),

  getPurchaseAnalytics: (params = {}) =>
    analyticsAPI.getPurchaseAnalytics(params),

  getInventoryValue: () =>
    analyticsAPI.getInventoryValue(),
  getPurchaseOrders: (params = {}) =>
  api.get("/purchases", { params }),
  
  getRecentStockHistory: () =>
  api.get("/stock-history", {
    params: { page: 1, limit: 8 },
  }),
};

export default inventoryExecutiveApi;
