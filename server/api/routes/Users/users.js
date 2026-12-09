const express = require("express");
const router = express.Router();
const { protect } = require("../../middleware/auth");
const { requireAdmin } = require("../../middleware/admin");
const {
  getUsers, createUser, updateUser, deleteUser, getRoles, createRole,
  updateRole, deleteRole, getActivity,
} = require("../../controller/Users/users");

router.use(protect, requireAdmin);
router.get("/", getUsers);
router.post("/", createUser);
router.get("/roles", getRoles);
router.post("/roles", createRole);
router.put("/roles/:id", updateRole);
router.delete("/roles/:id", deleteRole);
router.get("/activity", getActivity);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

module.exports = router;
