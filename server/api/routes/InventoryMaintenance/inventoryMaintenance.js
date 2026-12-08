const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const {
  getAdjustments,
  createAdjustment,
  getCounts,
  createCount,
  updateCount,
  deleteCount,
} = require("../../controller/InventoryMaintenance/inventoryMaintenance");

router.use(protect);
router.get("/adjustments", getAdjustments);
router.post("/adjustments", createAdjustment);
router.get("/counts", getCounts);
router.post("/counts", createCount);
router.put("/counts/:id", updateCount);
router.delete("/counts/:id", deleteCount);

module.exports = router;
