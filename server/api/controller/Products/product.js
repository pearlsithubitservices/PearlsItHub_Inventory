
const Product = require('../../models/Product');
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
// GET ALL PRODUCTS WITH SEARCH AND FILTERS
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      status,
      brand,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { barcode: { $regex: search, $options: "i" } }
      ];
    }

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (brand) filter.brand = brand;

    const pageNumber = Math.max(1, Number(page));
    const pageLimit = Math.max(1, Number(limit));

    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("supplierId")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageLimit)
      .limit(pageLimit);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / pageLimit),
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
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
