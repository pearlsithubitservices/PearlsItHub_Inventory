const mongoose = require("mongoose");

const inventoryCountItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    expectedQuantity: { type: Number, required: true, min: 0 },
    countedQuantity: { type: Number, min: 0, default: null },
  },
  { _id: false },
);

const inventoryCountSchema = new mongoose.Schema(
  {
    referenceNo: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["Stock Count", "Cycle Count"],
      required: true,
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    countDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },
    assignedTo: { type: String, trim: true, default: "" },
    frequency: {
      type: String,
      enum: ["Weekly", "Monthly", "Quarterly", "Custom"],
    },
    nextCountDate: { type: Date },
    items: { type: [inventoryCountItemSchema], default: [] },
    notes: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

inventoryCountSchema.index({ type: 1, createdAt: -1 });
inventoryCountSchema.index({ type: 1, countDate: -1 });
inventoryCountSchema.index({ warehouse: 1, countDate: -1 });

module.exports = mongoose.model("InventoryCount", inventoryCountSchema);
