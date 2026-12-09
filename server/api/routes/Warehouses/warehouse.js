const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const { getWarehouses, getWarehouse, getWarehouseStock, setWarehouseProductStock, createWarehouse, updateWarehouse, deleteWarehouse } = require("../../controller/Warehouses/warehouse");

router.use(protect, authorizeModule("Stock Management"));
router.get("/", getWarehouses);
router.put("/:id/stock/:productId", setWarehouseProductStock);
router.get("/:id/stock", getWarehouseStock);
router.get("/:id", getWarehouse);
router.post("/", createWarehouse);
router.put("/:id", updateWarehouse);
router.delete("/:id", deleteWarehouse);

module.exports = router;