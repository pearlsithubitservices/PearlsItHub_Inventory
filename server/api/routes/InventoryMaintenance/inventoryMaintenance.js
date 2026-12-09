const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const {
  getAdjustments,
  createAdjustment,
  getCounts,
  createCount,
  updateCount,
  deleteCount,
} = require("../../controller/InventoryMaintenance/inventoryMaintenance");

router.use(protect, authorizeModule("Inventory Maintenance"));
router.get("/adjustments", getAdjustments);
router.post("/adjustments", createAdjustment);
router.get("/counts", getCounts);
router.post("/counts", createCount);
router.put("/counts/:id", updateCount);
router.delete("/counts/:id", deleteCount);

module.exports = router;
