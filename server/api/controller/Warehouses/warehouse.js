const Warehouse = require("../../models/Warehouse");
const WarehouseStock = require("../../models/WarehouseStock");
const Product = require("../../models/Product");
const StockHistory = require("../../models/StockHistory");

const getWarehouses = async (req, res) => {
  try {
    const { status, type } = req.query;
    let query = {};

    if (status) query.status = status;
    if (type) query.type = type;

    const warehouses = await Warehouse.find(query).sort({ name: 1 });
    res.json({ success: true, warehouses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.json({ success: true, warehouse });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWarehouseStock = async (req, res) => {
  try {
    const { page = 1, limit = 20, lowStock } = req.query;

    let query = { warehouse: req.params.id };
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$reorderLevel'] };
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const total = await WarehouseStock.countDocuments(query);
    const stock = await WarehouseStock.find(query)
      .populate('product', 'name sku category brand imageUrl')
      .skip(skip)
      .limit(limitNum)
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: stock.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      stock
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const setWarehouseProductStock = async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isFinite(quantity) || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a non-negative number"
      });
    }

    const [warehouse, product] = await Promise.all([
      Warehouse.findById(req.params.id),
      Product.findById(req.params.productId)
    ]);

    if (!warehouse) {
      return res.status(404).json({ success: false, message: "Warehouse not found" });
    }
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    let warehouseStock = await WarehouseStock.findOne({
      product: product._id,
      warehouse: warehouse._id
    });
    const previousWarehouseQuantity = warehouseStock?.quantity || 0;
    const quantityChange = quantity - previousWarehouseQuantity;
    const stockTotals = await WarehouseStock.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: null, quantity: { $sum: "$quantity" } } }
    ]);
    const previousStock = stockTotals[0]?.quantity
      ?? product.currentStock
      ?? product.stock
      ?? 0;
    const newStock = previousStock + quantityChange;

    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: "The stock adjustment would make total inventory negative"
      });
    }

    if (warehouseStock) {
      warehouseStock.quantity = quantity;
      warehouseStock.binLocation = req.body.binLocation || warehouseStock.binLocation;
      await warehouseStock.save();
    } else {
      warehouseStock = await WarehouseStock.create({
        product: product._id,
        warehouse: warehouse._id,
        quantity,
        reorderLevel: product.reorderLevel || 10,
        binLocation: req.body.binLocation || ""
      });
    }

    product.currentStock = newStock;
    product.stock = newStock;
    await product.save();

    const history = await StockHistory.create({
      product: product._id,
      warehouse: warehouse._id,
      transactionType: "Adjustment",
      quantityChange,
      previousStock,
      newStock,
      unitPrice: product.purchasePrice,
      totalValue: quantityChange * (product.purchasePrice || 0),
      reference: req.body.reference,
      notes: req.body.notes || "",
      performedBy: req.user?._id
    });

    res.json({ success: true, product, warehouseStock, history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, warehouse });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!warehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.json({ success: true, warehouse });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    const stockCount = await WarehouseStock.countDocuments({ warehouse: req.params.id });
    if (stockCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete warehouse with existing stock. Transfer stock first.'
      });
    }

    await warehouse.deleteOne();
    res.json({ success: true, message: 'Warehouse deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWarehouses,
  getWarehouse,
  getWarehouseStock,
  setWarehouseProductStock,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
};
