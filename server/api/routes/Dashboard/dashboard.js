const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { authorizeModule } = require("../../middleware/authorize");
const { getDashboard } = require("../../controller/Dashboard/dashboard");

router.use(protect, authorizeModule("Dashboard"));
router.get("/", getDashboard);

module.exports = router;