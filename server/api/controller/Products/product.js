
const Product = require('../../models/Product');
const WarehouseStock = require('../../models/WarehouseStock');
// CREATE PRODUCT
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
      sellingPrice
    } = req.body;

    if (!name || !productId || !category || !unit ||
        purchasePrice === undefined || sellingPrice === undefined) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      });
    }

    const existing = await Product.findOne({
      $or: [
        { productId },
        ...(sku ? [{ sku }] : []),
        ...(barcode ? [{ barcode }] : [])
      ]
    });

    if (existing) {
      return res.status(409).json({
        message: 'Product ID, SKU or Barcode already exists'
      });
    }

    const product = await Product.create({
      ...req.body,
      sku: sku || productId,
      price: sellingPrice,
      cost: purchasePrice,
      minStock: req.body.reorderLevel || 0
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET ALL PRODUCTS
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      brand,
      stockStatus,
      page = 1,
      limit = 10
    } = req.query;
    const query = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { productId: { $regex: escapedSearch, $options: 'i' } },
        { sku: { $regex: escapedSearch, $options: 'i' } },
        { barcode: { $regex: escapedSearch, $options: 'i' } }
      ];
    }

    if (category) query.category = category;
    if (status) query.status = status;
    if (brand) query.brand = brand;

    if (stockStatus === 'In Stock') {
      query.currentStock = { $gt: 0 };
    } else if (stockStatus === 'Out of Stock') {
      query.currentStock = { $lte: 0 };
    } else if (stockStatus === 'Low Stock') {
      query.$expr = {
        $and: [
          { $gt: ['$currentStock', 0] },
          { $lte: ['$currentStock', '$reorderLevel'] }
        ]
      };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('supplierId')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      products,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET SINGLE PRODUCT
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('supplierId');

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getProductStock = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('supplierId');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const warehouseStock = await WarehouseStock.find({ product: product._id })
      .populate('warehouse', 'name location');

    res.status(200).json({
      success: true,
      product,
      warehouseStock
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        price: req.body.sellingPrice,
        cost: req.body.purchasePrice,
        minStock: req.body.reorderLevel
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
