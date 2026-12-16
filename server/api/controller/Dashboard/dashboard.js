const Product = require("../../models/Product");
const Customer = require("../../models/Customer");
const Order = require("../../models/Order");
const Supplier = require("../../models/Supplier");
const StockHistory = require("../../models/StockHistory");

const getDashboard = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalSuppliers,
      totalOrders,
      lowStockProducts,
      outOfStockResult,
      ordersResult,
      recentOrders,
      topProducts,
      ordersByStatus,
      recentOrdersList,
    ] = await Promise.all([
      Product.countDocuments(),
      Customer.countDocuments(),
      Supplier.countDocuments(),
      Order.countDocuments(),

      Product.countDocuments({
        $expr: {
          $and: [
            { $gt: [{ $ifNull: ["$currentStock", "$stock"] }, 0] },
            {
              $lte: [
                { $ifNull: ["$currentStock", "$stock"] },
                { $ifNull: ["$reorderLevel", "$minStock"] },
              ],
            },
          ],
        },
      }),

      Product.countDocuments({
        $expr: {
          $lte: [{ $ifNull: ["$currentStock", "$stock"] }, 0],
        },
      }),

      Order.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$total" },
            avgOrderValue: { $avg: "$total" },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
              },
            },
            sales: { $sum: "$total" },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.name",
            quantity: { $sum: "$items.quantity" },
            revenue: { $sum: "$items.total" },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),

      Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            value: { $sum: "$total" },
          },
        },
      ]),

      Order.find()
        .populate("customer", "name")
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    const statusMap = {};
    ordersByStatus.forEach((item) => {
      statusMap[item._id] = {
        count: item.count,
        value: item.value,
      };
    });

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalCustomers,
        totalSuppliers,
        totalOrders,
        lowStockProducts,
        outOfStock: outOfStockResult,
        revenue: ordersResult[0]?.totalRevenue || 0,
        avgOrderValue: ordersResult[0]?.avgOrderValue || 0,
      },
      chartData: {
        salesChart: recentOrders,
        topProducts,
        ordersByStatus: statusMap,
      },
      recentOrders: recentOrdersList,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Dashboard charts and alerts from MongoDB
const getDashboardAnalytics = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const startDate = new Date(Date.UTC(currentYear, 0, 1));
    const endDate = new Date(Date.UTC(currentYear + 1, 0, 1));

    const [stockByCategory, lowStockProducts, monthlyMovements] =
      await Promise.all([
        Product.aggregate([
          {
            $group: {
              _id: { $ifNull: ["$category", "Uncategorized"] },
              productCount: { $sum: 1 },
              totalStock: {
                $sum: {
                  $ifNull: ["$currentStock", { $ifNull: ["$stock", 0] }],
                },
              },
            },
          },
          { $sort: { productCount: -1 } },
        ]),

        Product.aggregate([
          {
            $addFields: {
              dashboardStock: {
                $ifNull: ["$currentStock", { $ifNull: ["$stock", 0] }],
              },
              dashboardReorderLevel: {
                $ifNull: ["$reorderLevel", { $ifNull: ["$minStock", 0] }],
              },
            },
          },
          {
            $match: {
              $expr: {
                $lte: ["$dashboardStock", "$dashboardReorderLevel"],
              },
            },
          },
          { $sort: { dashboardStock: 1, name: 1 } },
          { $limit: 10 },
          {
            $project: {
              name: 1,
              category: 1,
              sku: 1,
              currentStock: "$dashboardStock",
              reorderLevel: "$dashboardReorderLevel",
            },
          },
        ]),

        StockHistory.aggregate([
          {
            $match: {
              createdAt: {
                $gte: startDate,
                $lt: endDate,
              },
            },
          },
          {
            $group: {
              _id: { $month: "$createdAt" },
              added: {
                $sum: {
                  $cond: [
                    { $gt: ["$quantityChange", 0] },
                    "$quantityChange",
                    0,
                  ],
                },
              },
              removed: {
                $sum: {
                  $cond: [
                    { $lt: ["$quantityChange", 0] },
                    { $abs: "$quantityChange" },
                    0,
                  ],
                },
              },
              netChange: { $sum: "$quantityChange" },
            },
          },
          { $sort: { _id: 1 } },
        ]),
      ]);

    // Include all 12 months, including months with no recorded movement.
    const monthlyInventoryGrowth = Array.from(
      { length: 12 },
      (_, index) => {
        const monthNumber = index + 1;
        const movement = monthlyMovements.find(
          (item) => item._id === monthNumber
        );

        return {
          month: new Date(Date.UTC(currentYear, index, 1)).toLocaleString(
            "en-US",
            { month: "short", timeZone: "UTC" }
          ),
          added: movement?.added || 0,
          removed: movement?.removed || 0,
          value: movement?.netChange || 0,
        };
      }
    );

    res.json({
      success: true,
      stockByCategory,
      lowStockProducts,
      monthlyInventoryGrowth,
      year: currentYear,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboard,
  getDashboardAnalytics,
};