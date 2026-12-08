
const express = require('express');
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  getProductStock,
  updateProduct,
  deleteProduct
} = require("../../controller/Products/product");

// Create Product
router.post('/', createProduct);

// Get All Products
router.get('/', getProducts);

// Keep the stock subroute before /:id so "stock" is not treated as an ID.
router.get('/:id/stock', getProductStock);

// Get Single Product
router.get('/:id', getProductById);

// Update Product
router.put('/:id', updateProduct);

// Delete Product
router.delete('/:id', deleteProduct);

module.exports = router;
