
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
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('supplierId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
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
