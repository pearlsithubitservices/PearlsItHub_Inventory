const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    desc: { type: String, default: "" },
    permissions: [
      {
        module: { type: String, required: true },
        actions: [{ type: String, enum: ["View", "Create", "Edit", "Delete", "Approve", "Export"] }],
      },
    ],
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Role", roleSchema);
