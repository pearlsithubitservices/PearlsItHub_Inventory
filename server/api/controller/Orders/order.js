const Order = require("../../models/Order");
const Product = require("../../models/Product");
const Customer = require("../../models/Customer");
const StockHistory = require("../../models/StockHistory");

const billingSummaryPipeline = (match) => [
  { $match: match },
  {
    $project: {
      total: 1,
      customer: 1,
      itemsSold: {
        $reduce: {
          input: { $ifNull: ["$items", []] },
          initialValue: 0,
          in: { $add: ["$$value", { $ifNull: ["$$this.quantity", 0] }] },
        },
      },
    },
  },
  {
    $group: {
      _id: null,
      sales: { $sum: "$total" },
      bills: { $sum: 1 },
      customers: { $addToSet: "$customer" },
      itemsSold: { $sum: "$itemsSold" },
    },
  },
];

const getBillingDashboard = async (req, res) => {
  try {
    const days = Number(req.query.days || 30);
    if (![7, 30, 90].includes(days)) {
      return res.status(400).json({ success: false, message: "Days must be 7, 30, or 90." });
    }

    const rangeStart = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const salesMatch = { createdAt: { $gte: rangeStart }, status: { $ne: "Cancelled" } };
    const [
      [periodStats],
      paymentSummary,
      recentBills,
      [todayStats],
      pendingOrders,
      confirmedOrders,
      cancelledOrders,
      [inventoryAlerts],
    ] = await Promise.all([
      Order.aggregate(billingSummaryPipeline(salesMatch)),
      Order.aggregate([
        { $match: salesMatch },
        {
          $group: {
            _id: "$paymentMethod",
            bills: { $sum: 1 },
            amount: { $sum: "$total" },
          },
        },
        { $sort: { amount: -1 } },
      ]),
      Order.find({ createdAt: { $gte: rangeStart } })
        .select("orderNumber customer items subtotal tax discount total paymentMethod status createdAt")
        .populate("customer", "name email phone")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Order.aggregate(
        billingSummaryPipeline({
          createdAt: { $gte: todayStart },
          status: { $ne: "Cancelled" },
        }),
      ),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({ status: "Confirmed" }),
      Order.countDocuments({ status: "Cancelled" }),
      Product.aggregate([
        {
          $project: {
            availableStock: {
              $max: [
                { $ifNull: ["$currentStock", 0] },
                { $ifNull: ["$stock", 0] },
              ],
            },
            reorderLevel: { $ifNull: ["$reorderLevel", { $ifNull: ["$minStock", 0] }] },
          },
        },
        {
          $group: {
            _id: null,
            lowStockProducts: {
              $sum: {
                $cond: [
                  { $and: [{ $gt: ["$availableStock", 0] }, { $lte: ["$availableStock", "$reorderLevel"] }] },
                  1,
                  0,
                ],
              },
            },
            outOfStock: { $sum: { $cond: [{ $lte: ["$availableStock", 0] }, 1, 0] } },
          },
        },
        { $project: { _id: 0, lowStockProducts: 1, outOfStock: 1 } },
      ]),
    ]);

    const toSummary = (summary = {}) => ({
      sales: summary.sales || 0,
      bills: summary.bills || 0,
      customersServed: summary.customers?.length || 0,
      itemsSold: summary.itemsSold || 0,
    });

    res.json({
      success: true,
      data: {
        stats: toSummary(periodStats),
        today: toSummary(todayStats),
        payments: paymentSummary.map(({ _id, bills, amount }) => ({
          method: _id,
          bills,
          amount,
        })),
        recentBills,
        orderQueue: { pending: pendingOrders, confirmed: confirmedOrders, cancelled: cancelledOrders },
        inventoryAlerts: inventoryAlerts || { lowStockProducts: 0, outOfStock: 0 },
      },
    });
  } catch (error) {
    console.error("Billing dashboard query failed:", error);
    res.status(500).json({
      success: false,
      message: "The billing dashboard could not read data from the database.",
    });
  }
};

const restoreOrderStock = async (order, performedBy) => {
  const historyEntries = [];

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    const previousStock = Math.max(product.currentStock || 0, product.stock || 0);
    const newStock = previousStock + item.quantity;
    product.currentStock = newStock;
    product.stock = newStock;
    await product.save();

    const unitCost = product.purchasePrice || product.cost || 0;
    historyEntries.push({
      product: product._id,
      transactionType: "Return",
      quantityChange: item.quantity,
      previousStock,
      newStock,
      unitPrice: unitCost,
      totalValue: unitCost * item.quantity,
      reference: order.orderNumber,
      referenceModel: "Order",
      performedBy,
      notes: "Stock restored after order cancellation",
    });
  }

  if (historyEntries.length) await StockHistory.insertMany(historyEntries);
};

const getOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status) query.status = status;
    if (search) query.orderNumber = { $regex: search, $options: 'i' };
    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrder = async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }

    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone address')
      .populate('items.product', 'sku image');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const { customer, items, tax, discount, paymentMethod, notes } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "At least one order item is required." });
    }

    let subtotal = 0;
    const processedItems = [];
    const stockHistoryEntries = [];
    const orderNumber = 'ORD-' + Date.now();

    for (const item of items) {
      if (!item || !item.product) {
        return res.status(400).json({ message: "Every order item must reference a product." });
      }
      const quantity = Number(item.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: "Order quantities must be positive numbers." });
      }

      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      const availableStock = Math.max(product.currentStock || 0, product.stock || 0);
      if (availableStock < quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
      const unitPrice = Number(product.sellingPrice ?? product.price);
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return res.status(400).json({ message: `Product ${product.name} has an invalid selling price.` });
      }
      const itemTotal = unitPrice * quantity;
      subtotal += itemTotal;
      processedItems.push({
        product: product._id,
        name: product.name,
        quantity,
        price: unitPrice,
        total: itemTotal
      });
      const newStock = availableStock - quantity;
      product.currentStock = newStock;
      product.stock = product.currentStock;
      await product.save();
      const unitCost = product.purchasePrice || product.cost || 0;
      stockHistoryEntries.push({
        product: product._id,
        transactionType: "Sale",
        quantityChange: -quantity,
        previousStock: availableStock,
        newStock,
        unitPrice: unitCost,
        totalValue: unitCost * quantity,
        reference: orderNumber,
        referenceModel: "Order",
        performedBy: req.user._id,
      });
    }

    const taxAmount = subtotal * (tax || 0) / 100;
    const discountAmount = subtotal * (discount || 0) / 100;
    const total = subtotal + taxAmount - discountAmount;

    const order = await Order.create({
      orderNumber,
      customer,
      items: processedItems,
      subtotal,
      tax: taxAmount,
      discount: discountAmount,
      total,
      paymentMethod: {
        cash: "Cash",
        card: "Card",
        bank_transfer: "Bank_Transfer",
        credit: "Credit"
      }[String(paymentMethod).toLowerCase()] || paymentMethod,
      notes,
      status: 'Confirmed'
    });

    await StockHistory.insertMany(stockHistoryEntries);

    const customerDoc = await Customer.findById(customer);
    if (customerDoc) {
      customerDoc.totalPurchases += total;
      customerDoc.lastPurchase = new Date();
      await customerDoc.save();
    }

    const populatedOrder = await Order.findById(order._id).populate('customer', 'name');
    res.status(201).json({ success: true, order: populatedOrder });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    let order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const normalizedStatus = String(status).toLowerCase();
    const currentStatus = String(order.status).toLowerCase();
    if (currentStatus === 'cancelled' && normalizedStatus !== 'cancelled') {
      return res.status(400).json({ message: 'Cannot update cancelled order' });
    }
    if (normalizedStatus === 'cancelled' && currentStatus !== 'cancelled') {
      await restoreOrderStock(order, req.user._id);
    }
    const normalizedStatusValue = {
      pending: "Pending",
      confirmed: "Confirmed",
      shipped: "Shipped",
      delivered: "Delivered",
      cancelled: "Cancelled"
    }[normalizedStatus];
    if (!normalizedStatusValue) {
      return res.status(400).json({ message: "Invalid order status" });
    }
    order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: normalizedStatusValue },
      { new: true }
    );
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (String(order.status).toLowerCase() !== 'cancelled') {
      await restoreOrderStock(order, req.user._id);
    }
    await order.remove();
    res.json({ success: true, message: 'Order deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBillingDashboard,
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
};
