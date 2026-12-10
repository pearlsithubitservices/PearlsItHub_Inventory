
const Product = require("../../models/Product");
const WarehouseStock = require("../../models/WarehouseStock");

// ==========================================
// CREATE PRODUCT
// ==========================================
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      productId,
      sku,
      barcode,
      category,
      unit,
      purchasePrice,
      sellingPrice,
    } = req.body;

    if (
      !name ||
      !productId ||
      !category ||
      !unit ||
      purchasePrice === undefined ||
      sellingPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (
      !Number.isFinite(Number(purchasePrice)) ||
      Number(purchasePrice) < 0 ||
      !Number.isFinite(Number(sellingPrice)) ||
      Number(sellingPrice) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Purchase price and selling price must be valid non-negative numbers",
      });
    }

    const duplicateConditions = [{ productId }];

    if (sku) duplicateConditions.push({ sku });
    if (barcode) duplicateConditions.push({ barcode });

    const existing = await Product.findOne({
      $or: duplicateConditions,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Product ID, SKU or Barcode already exists",
      });
    }

    const product = await Product.create({
      ...req.body,
      sku: sku || productId,
      price: Number(sellingPrice),
      cost: Number(purchasePrice),
      minStock: req.body.reorderLevel ?? 0,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET ALL PRODUCTS WITH SEARCH AND FILTERS
// ==========================================
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      brand,
      stockStatus,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // Search by name, product ID, SKU and barcode
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { productId: { $regex: escapedSearch, $options: "i" } },
        { sku: { $regex: escapedSearch, $options: "i" } },
        { barcode: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Category filter
    if (category) query.category = category;

    // Product status filter
    if (status) query.status = status;

    // Brand filter
    if (brand) query.brand = brand;

    // Stock status filter
    if (stockStatus === "In Stock") {
      query.currentStock = { $gt: 0 };
    } else if (stockStatus === "Out of Stock") {
      query.currentStock = { $lte: 0 };
    } else if (stockStatus === "Low Stock") {
      query.$expr = {
        $and: [
          {
            $gt: [
              { $ifNull: ["$currentStock", 0] },
              0,
            ],
          },
          {
            $lte: [
              { $ifNull: ["$currentStock", 0] },
              { $ifNull: ["$reorderLevel", 0] },
            ],
          },
        ],
      };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const skip = (pageNum - 1) * limitNum;

    const [total, products] = await Promise.all([
      Product.countDocuments(query),

      Product.find(query)
        .populate("supplierId")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET SINGLE PRODUCT
// ==========================================
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("supplierId");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// GET PRODUCT STOCK BY WAREHOUSE
// ==========================================
exports.getProductStock = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("supplierId");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const warehouseStock = await WarehouseStock.find({
      product: product._id,
    }).populate("warehouse", "name location");

    res.status(200).json({
      success: true,
      product,
      warehouseStock,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// UPDATE PRODUCT
// ==========================================
exports.updateProduct = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.body.sellingPrice !== undefined) {
      updateData.price = Number(req.body.sellingPrice);
    }

    if (req.body.purchasePrice !== undefined) {
      updateData.cost = Number(req.body.purchasePrice);
    }

    if (req.body.reorderLevel !== undefined) {
      updateData.minStock = Number(req.body.reorderLevel);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==========================================
// DELETE PRODUCT
// ==========================================
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Prevent deletion if stock exists in any warehouse
    const warehouseStockExists = await WarehouseStock.exists({
      product: product._id,
      quantity: { $gt: 0 },
    });

    if (warehouseStockExists) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete product with available warehouse stock.",
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
