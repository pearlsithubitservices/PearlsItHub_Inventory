const mongoose = require("mongoose");

const userActivitySchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true },
    target: { type: String, required: true },
    type: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("UserActivity", userActivitySchema);
