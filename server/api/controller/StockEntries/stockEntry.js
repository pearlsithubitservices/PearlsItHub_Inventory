
const mongoose = require("mongoose");

const StockEntry = require("../../models/StockEntry");
const Product = require("../../models/Product");
const WarehouseStock = require("../../models/WarehouseStock");
const StockHistory = require("../../models/StockHistory");
const Warehouse = require("../../models/Warehouse");

// Supported source types
const transactionTypeMap = {
  purchase: "Purchase",
  "purchase order": "Purchase",
  "stock in": "Purchase",
  sale: "Sale",
  "stock out": "Sale",
  transfer: "Transfer",
  adjustment: "Adjustment",
  return: "Return",
  damage: "Damage",
  lost: "Lost",
};

// GET ALL STOCK ENTRIES
const getStockEntries = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { referenceNo: { $regex: search, $options: "i" } },
        { sourceDocument: { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const skip = (pageNum - 1) * limitNum;

    const [total, entries] = await Promise.all([
      StockEntry.countDocuments(query),
      StockEntry.find(query)
        .populate("warehouse", "name location")
        .populate("items.product", "name sku")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    res.json({
      success: true,
      count: entries.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      entries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE STOCK ENTRY
const getStockEntry = async (req, res) => {
  try {
    const entry = await StockEntry.findById(req.params.id)
      .populate("warehouse", "name location")
      .populate("items.product", "name sku");

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: "Stock entry not found",
      });
    }

    res.json({
      success: true,
      entry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE STOCK ENTRY
const createStockEntry = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      referenceNo,
      date,
      status,
      sourceType,
      sourceDocument,
      expectedDeliveryDate,
      warehouse,
      storageLocation,
      user,
      items,
      remarks,
      notes,
    } = req.body;

    const normalizedSource = String(sourceType || "")
      .trim()
      .toLowerCase();

    const transactionType = transactionTypeMap[normalizedSource];

    if (!transactionType) {
      return res.status(400).json({
        success: false,
        message: "Unsupported stock transaction type.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(warehouse) ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid warehouse and at least one stock item are required.",
      });
    }

    // Validate items before changing stock
    for (const item of items) {
      const quantity = Number(item.quantity);
      const unitCost = Number(item.unitCost);

      if (
        !mongoose.Types.ObjectId.isValid(item.product) ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(unitCost) ||
        unitCost < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Each item must have a valid product, positive quantity and non-negative unit cost.",
        });
      }
    }

    await session.withTransaction(async () => {
      const warehouseExists = await Warehouse.findById(warehouse)
        .session(session);

      if (!warehouseExists) {
        throw new Error("Warehouse not found");
      }

      let totalQuantity = 0;
      let totalCost = 0;
      const processedItems = [];

      for (const item of items) {
        const quantity = Number(item.quantity);
        const unitCost = Number(item.unitCost);
        const itemTotal = quantity * unitCost;

        const product = await Product.findById(item.product)
          .session(session);

        if (!product) {
          throw new Error(`Product not found: ${item.product}`);
        }

        const previousStock = Number(product.currentStock ?? product.stock ?? 0);
        const newStock = previousStock + quantity;

        // Update product stock
        await Product.updateOne(
          { _id: product._id },
          {
            $inc: {
              currentStock: quantity,
              stock: quantity,
            },
          },
          { session }
        );

        // Update warehouse stock
        const warehouseStock = await WarehouseStock.findOne({
          product: product._id,
          warehouse,
        }).session(session);

        if (warehouseStock) {
          await WarehouseStock.updateOne(
            { _id: warehouseStock._id },
            {
              $inc: { quantity },
              $set: { lastRestocked: new Date() },
            },
            { session }
          );
        } else {
          await WarehouseStock.create(
            [
              {
                product: product._id,
                warehouse,
                quantity,
                reorderLevel: product.reorderLevel || 10,
                binLocation: storageLocation || "",
                lastRestocked: new Date(),
              },
            ],
            { session }
          );
        }

        processedItems.push({
          product: product._id,
          productName: product.name,
          skuCode: product.sku || product.barcode || "",
          unit: product.unit || item.unit || "Nos",
          quantity,
          unitCost,
          totalCost: itemTotal,
          expiryDate: item.expiryDate || null,
        });

        // Record stock history
        await StockHistory.create(
          [
            {
              product: product._id,
              warehouse,
              transactionType,
              quantityChange: quantity,
              previousStock,
              newStock,
              unitPrice: unitCost,
              totalValue: itemTotal,
              reference: referenceNo,
              notes: remarks || notes || "",
              performedBy: req.user?._id,
              expiryDate: item.expiryDate || null,
            },
          ],
          { session }
        );

        totalQuantity += quantity;
        totalCost += itemTotal;
      }

      // Create stock entry
      const [stockEntry] = await StockEntry.create(
        [
          {
            referenceNo,
            date: date || new Date(),
            status,
            sourceType,
            sourceDocument,
            expectedDeliveryDate: expectedDeliveryDate || null,
            warehouse,
            storageLocation,
            user,
            items: processedItems,
            remarks,
            notes,
            totalQuantity,
            totalCost,
            createdBy: req.user?._id,
          },
        ],
        { session }
      );

      // Store created entry ID for response
      req.createdStockEntry = stockEntry;
    });

    res.status(201).json({
      success: true,
      stockEntry: req.createdStockEntry,
    });
  } catch (error) {
    console.error("Error creating stock entry:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

// DELETE STOCK ENTRY AND REVERSE STOCK
const deleteStockEntry = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const entry = await StockEntry.findById(req.params.id)
        .session(session);

      if (!entry) {
        throw new Error("Stock entry not found");
      }

      for (const item of entry.items) {
        const quantity = Number(item.quantity);

        const product = await Product.findById(item.product)
          .session(session);

        if (!product) {
          throw new Error(`Product not found: ${item.product}`);
        }

        const previousStock = Number(product.currentStock ?? product.stock ?? 0);

        if (previousStock < quantity) {
          throw new Error(
            `Cannot delete entry: insufficient current stock for ${item.productName}`
          );
        }

        const newStock = previousStock - quantity;

        await Product.updateOne(
          { _id: product._id },
          {
            $inc: {
              currentStock: -quantity,
              stock: -quantity,
            },
          },
          { session }
        );

        const warehouseStock = await WarehouseStock.findOne({
          product: product._id,
          warehouse: entry.warehouse,
        }).session(session);

        if (!warehouseStock || warehouseStock.quantity < quantity) {
          throw new Error(
            `Insufficient warehouse stock for ${item.productName}`
          );
        }

        await WarehouseStock.updateOne(
          { _id: warehouseStock._id },
          { $inc: { quantity: -quantity } },
          { session }
        );

        await StockHistory.create(
          [
            {
              product: product._id,
              warehouse: entry.warehouse,
              transactionType: "Adjustment",
              quantityChange: -quantity,
              previousStock,
              newStock,
              unitPrice: Number(item.unitCost || 0),
              totalValue: quantity * Number(item.unitCost || 0),
              reference: entry.referenceNo,
              notes: "Stock reversed due to stock entry deletion",
              performedBy: req.user?._id,
            },
          ],
          { session }
        );
      }

      await entry.deleteOne({ session });
    });

    res.json({
      success: true,
      message: "Stock entry deleted and stock quantities reversed successfully.",
    });
  } catch (error) {
    console.error("Error deleting stock entry:", error);

    res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getStockEntries,
  getStockEntry,
  createStockEntry,
  deleteStockEntry,
};
