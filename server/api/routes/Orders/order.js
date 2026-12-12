const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const { getOrders, getOrder, createOrder, updateOrderStatus, deleteOrder } = require("../../controller/Orders/order");

router.use(protect, authorizeModule("Customer & Order Management"));
router.param("id", (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return res.status(400).json({ success: false, message: "Invalid order ID" });
  }
  return next();
});
router.get("/", getOrders);
router.get("/:id([a-fA-F0-9]{24})", getOrder);
router.post("/", createOrder);
router.put("/:id/status", updateOrderStatus);
router.delete("/:id", deleteOrder);

module.exports = router;