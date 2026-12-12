const mongoose = require("mongoose");
const Product = require("../../models/Product");
const StockHistory = require("../../models/StockHistory");
const Purchase = require("../../models/Purchase");
const WarehouseStock = require("../../models/WarehouseStock");

const stockQuantity = {
  $ifNull: ["$currentStock", { $ifNull: ["$stock", 0] }],
};
const reorderQuantity = {
  $ifNull: ["$reorderLevel", { $ifNull: ["$minStock", 0] }],
};

const createBadRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const getDateFilter = (query, field) => {
  const filter = {};
  let startDate;
  let endDate;

  if (query.startDate) {
    startDate = new Date(query.startDate);
    if (Number.isNaN(startDate.getTime())) {
      throw createBadRequest("startDate must be a valid date.");
    }
    filter.$gte = startDate;
  }

  if (query.endDate) {
    endDate = new Date(query.endDate);
    if (Number.isNaN(endDate.getTime())) {
      throw createBadRequest("endDate must be a valid date.");
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate)) {
      endDate.setUTCHours(23, 59, 59, 999);
    }
    filter.$lte = endDate;
  }

  if (startDate && endDate && startDate > endDate) {
    throw createBadRequest("startDate cannot be later than endDate.");
  }

  return Object.keys(filter).length ? { [field]: filter } : {};
};

const getObjectIdFilter = (value, fieldName) => {
  if (!value) return undefined;
  if (!mongoose.isValidObjectId(value)) {
    throw createBadRequest(`${fieldName} must be a valid id.`);
  }
  return new mongoose.Types.ObjectId(value);
};

const handleError = (res, error) =>
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
  });

const normalizedTransactionType = {
  $switch: {
    branches: [
      { case: { $eq: [{ $toLower: "$transactionType" }, "purchase"] }, then: "Purchase" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "sale"] }, then: "Sale" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "transfer"] }, then: "Transfer" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "adjustment"] }, then: "Adjustment" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "return"] }, then: "Return" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "damage"] }, then: "Damage" },
      { case: { $eq: [{ $toLower: "$transactionType" }, "lost"] }, then: "Lost" },
    ],
    default: "Other",
  },
};

const getStockOverview = async (req, res) => {
  try {
    const [
      totalProducts,
      totalStock,
      lowStockProducts,
      outOfStockProducts,
      stockByCategory,
      stockByWarehouse,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.aggregate([
        { $group: { _id: null, total: { $sum: stockQuantity } } },
      ]),
      Product.countDocuments({
        $expr: { $lte: [stockQuantity, reorderQuantity] },
      }),
      Product.countDocuments({
        $expr: { $lte: [stockQuantity, 0] },
      }),
      Product.aggregate([
        {
          $group: {
            _id: "$category",
            totalStock: { $sum: stockQuantity },
            productCount: { $sum: 1 },
            totalValue: {
              $sum: {
                $multiply: [
                  stockQuantity,
                  { $ifNull: ["$sellingPrice", "$price"] },
                ],
              },
            },
          },
        },
        { $sort: { totalValue: -1 } },
      ]),
      WarehouseStock.aggregate([
        {
          $lookup: {
            from: "warehouses",
            localField: "warehouse",
            foreignField: "_id",
            as: "warehouseInfo",
          },
        },
        { $unwind: "$warehouseInfo" },
        {
          $group: {
            _id: "$warehouse",
            name: { $first: "$warehouseInfo.name" },
            location: { $first: "$warehouseInfo.location" },
            totalStock: { $sum: "$quantity" },
            productCount: { $sum: 1 },
          },
        },
        { $sort: { name: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      overview: {
        totalProducts,
        totalStock: totalStock[0]?.total || 0,
        lowStockProducts,
        outOfStockProducts,
        stockByCategory,
        stockByWarehouse,
      },
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getStockMovement = async (req, res) => {
  try {
    const matchQuery = {
      ...getDateFilter(req.query, "createdAt"),
    };
    const productId = getObjectIdFilter(req.query.productId, "productId");
    const warehouseId = getObjectIdFilter(req.query.warehouseId, "warehouseId");
    if (productId) matchQuery.product = productId;
    if (warehouseId) matchQuery.warehouse = warehouseId;

    const pipeline = [
      { $match: matchQuery },
      { $addFields: { reportTransactionType: normalizedTransactionType } },
    ];
    const [movements, byTransactionType] = await Promise.all([
      StockHistory.aggregate([
        ...pipeline,
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "UTC",
                },
              },
              type: "$reportTransactionType",
            },
            count: { $sum: 1 },
            totalQuantity: { $sum: { $abs: "$quantityChange" } },
            totalValue: { $sum: { $abs: { $ifNull: ["$totalValue", 0] } } },
          },
        },
        { $sort: { "_id.date": 1, "_id.type": 1 } },
      ]),
      StockHistory.aggregate([
        ...pipeline,
        {
          $group: {
            _id: "$reportTransactionType",
            count: { $sum: 1 },
            totalQuantity: { $sum: { $abs: "$quantityChange" } },
            totalValue: { $sum: { $abs: { $ifNull: ["$totalValue", 0] } } },
          },
        },
        { $sort: { totalQuantity: -1 } },
      ]),
    ]);

    res.json({ success: true, movements, byTransactionType });
  } catch (error) {
    handleError(res, error);
  }
};

const getLowStockAlerts = async (req, res) => {
  try {
    const products = await Product.aggregate([
      {
        $addFields: {
          currentStock: stockQuantity,
          reorderLevel: reorderQuantity,
        },
      },
      { $match: { $expr: { $lte: ["$currentStock", "$reorderLevel"] } } },
      { $sort: { currentStock: 1, name: 1 } },
      { $limit: 50 },
      {
        $project: {
          name: 1,
          sku: 1,
          currentStock: 1,
          reorderLevel: 1,
          category: 1,
          brand: 1,
          supplierId: { $ifNull: ["$supplierId", "$supplier"] },
        },
      },
      {
        $lookup: {
          from: "suppliers",
          localField: "supplierId",
          foreignField: "_id",
          as: "supplierInfo",
        },
      },
      {
        $addFields: {
          supplier: { $arrayElemAt: ["$supplierInfo", 0] },
        },
      },
      {
        $project: {
          name: 1,
          sku: 1,
          currentStock: 1,
          reorderLevel: 1,
          category: 1,
          brand: 1,
          supplier: { name: 1 },
        },
      },
    ]);

    res.json({ success: true, products });
  } catch (error) {
    handleError(res, error);
  }
};

const getPurchaseAnalytics = async (req, res) => {
  try {
    const matchQuery = getDateFilter(req.query, "orderDate");
    const [purchaseStats, topSuppliers] = await Promise.all([
      Purchase.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalAmount: { $sum: "$totalAmount" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Purchase.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$supplier",
            orderCount: { $sum: 1 },
            totalSpent: { $sum: "$totalAmount" },
          },
        },
        {
          $lookup: {
            from: "suppliers",
            localField: "_id",
            foreignField: "_id",
            as: "supplierInfo",
          },
        },
        { $unwind: "$supplierInfo" },
        {
          $project: {
            _id: 1,
            name: "$supplierInfo.name",
            orderCount: 1,
            totalSpent: 1,
          },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.json({ success: true, purchaseStats, topSuppliers });
  } catch (error) {
    handleError(res, error);
  }
};

const getInventoryValue = async (req, res) => {
  try {
    const [inventoryValue, valueByCategory] = await Promise.all([
      Product.aggregate([
        {
          $project: {
            totalValue: {
              $multiply: [
                stockQuantity,
                { $ifNull: ["$sellingPrice", "$price"] },
              ],
            },
            costValue: {
              $multiply: [
                stockQuantity,
                { $ifNull: ["$purchasePrice", "$cost"] },
              ],
            },
          },
        },
        {
          $group: {
            _id: null,
            totalSellingValue: { $sum: "$totalValue" },
            totalCostValue: { $sum: "$costValue" },
            potentialProfit: {
              $sum: { $subtract: ["$totalValue", "$costValue"] },
            },
          },
        },
      ]),
      Product.aggregate([
        {
          $group: {
            _id: "$category",
            totalValue: {
              $sum: {
                $multiply: [
                  stockQuantity,
                  { $ifNull: ["$sellingPrice", "$price"] },
                ],
              },
            },
            productCount: { $sum: 1 },
          },
        },
        { $sort: { totalValue: -1 } },
      ]),
    ]);

    res.json({
      success: true,
      inventoryValue: inventoryValue[0] || {
        totalSellingValue: 0,
        totalCostValue: 0,
        potentialProfit: 0,
      },
      valueByCategory,
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getStockOverview,
  getStockMovement,
  getLowStockAlerts,
  getPurchaseAnalytics,
  getInventoryValue,
  getDateFilter,
  getObjectIdFilter,
};
