const mongoose = require("mongoose");
const Product = require("../../models/Product");
const StockHistory = require("../../models/StockHistory");
const Purchase = require("../../models/Purchase");
const WarehouseStock = require("../../models/WarehouseStock");
const Order = require("../../models/Order");
const InventoryCount = require("../../models/InventoryCount");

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
            paidAmount: { $sum: { $ifNull: ["$paidAmount", 0] } },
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
            totalSpent: { $sum: { $ifNull: ["$paidAmount", 0] } },
            totalOrderValue: { $sum: "$totalAmount" },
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
            totalOrderValue: 1,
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

const getSalesAnalytics = async (req, res) => {
  try {
    const matchQuery = {
      ...getDateFilter(req.query, "createdAt"),
      status: { $ne: "Cancelled" },
    };
    const [overview, salesByDate, topCustomers] = await Promise.all([
      Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            orderCount: { $sum: 1 },
            revenue: { $sum: "$total" },
          },
        },
        {
          $project: {
            _id: 0,
            orderCount: 1,
            revenue: 1,
            averageOrderValue: {
              $cond: [
                { $gt: ["$orderCount", 0] },
                { $divide: ["$revenue", "$orderCount"] },
                0,
              ],
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "UTC",
              },
            },
            orderCount: { $sum: 1 },
            revenue: { $sum: "$total" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$customer",
            orderCount: { $sum: 1 },
            revenue: { $sum: "$total" },
          },
        },
        {
          $lookup: {
            from: "customers",
            localField: "_id",
            foreignField: "_id",
            as: "customerInfo",
          },
        },
        { $unwind: { path: "$customerInfo", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            name: { $ifNull: ["$customerInfo.name", "Deleted customer"] },
            orderCount: 1,
            revenue: 1,
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.json({
      success: true,
      overview: overview[0] || {
        orderCount: 0,
        revenue: 0,
        averageOrderValue: 0,
      },
      salesByDate,
      topCustomers,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getCycleCountAnalytics = async (req, res) => {
  try {
    const matchQuery = {
      ...getDateFilter(req.query, "countDate"),
      type: "Cycle Count",
    };
    const results = await InventoryCount.aggregate([
      { $match: matchQuery },
      {
        $addFields: {
          varianceUnits: {
            $sum: {
              $map: {
                input: { $ifNull: ["$items", []] },
                as: "item",
                in: {
                  $cond: [
                    { $ne: [{ $ifNull: ["$$item.countedQuantity", null] }, null] },
                    {
                      $abs: {
                        $subtract: [
                          "$$item.countedQuantity",
                          "$$item.expectedQuantity",
                        ],
                      },
                    },
                    0,
                  ],
                },
              },
            },
          },
        },
      },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalCounts: { $sum: 1 },
                completedCounts: {
                  $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
                },
                inProgressCounts: {
                  $sum: { $cond: [{ $eq: ["$status", "In Progress"] }, 1, 0] },
                },
                pendingCounts: {
                  $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
                },
                varianceUnits: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "Completed"] },
                      "$varianceUnits",
                      0,
                    ],
                  },
                },
              },
            },
            { $project: { _id: 0 } },
          ],
          history: [
            { $sort: { countDate: -1, createdAt: -1 } },
            { $limit: 50 },
            {
              $lookup: {
                from: "warehouses",
                localField: "warehouse",
                foreignField: "_id",
                as: "warehouseInfo",
              },
            },
            {
              $unwind: {
                path: "$warehouseInfo",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $project: {
                referenceNo: 1,
                status: 1,
                countDate: 1,
                assignedTo: 1,
                varianceUnits: 1,
                warehouseName: {
                  $ifNull: ["$warehouseInfo.name", "Deleted warehouse"],
                },
                itemCount: { $size: { $ifNull: ["$items", []] } },
              },
            },
          ],
        },
      },
    ]);

    const result = results[0] || {};
    res.json({
      success: true,
      summary: result.summary?.[0] || {
        totalCounts: 0,
        completedCounts: 0,
        inProgressCounts: 0,
        pendingCounts: 0,
        varianceUnits: 0,
      },
      history: result.history || [],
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
  getSalesAnalytics,
  getCycleCountAnalytics,
  getDateFilter,
  getObjectIdFilter,
};
