const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const { getCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer } = require("../../controller/Customers/customer");

router.use(protect, authorizeModule("Customer & Order Management"));
router.get("/", getCustomers);
router.get("/:id", getCustomer);
router.post("/", createCustomer);
router.put("/:id", updateCustomer);
router.delete("/:id", deleteCustomer);

module.exports = router;