
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  // Basic Information
  name: { type: String, required: true },
  productId: { type: String },
  sku: { type: String, unique: true, sparse: true },
  barcode: { type: String },
  description: { type: String },
  category: { type: String, required: true },
  subCategory: { type: String },
  brand: { type: String },
  unit: { type: String },
  sellInPack: { type: String },

  // Product Details
  hsnSacCode: { type: String },
  tagForProduct: { type: String },
  perishableProduct: { type: String, enum: ['Yes', 'No'], default: 'No' },
  weightInGm: { type: Number },
  sizeInCm: { type: String },
  dateOfManufacture: { type: Date },
  mfgLicenseNumber: { type: String },

  // Pricing & Tax
  purchasePrice: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  mrp: { type: Number },
  taxRate: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },

  // Inventory Settings
  trackInventory: { type: Boolean, default: true },
  trackBatch: { type: Boolean, default: false },
  trackExpiry: { type: Boolean, default: false },
  reorderLevel: { type: Number, default: 0 },

  // Supplier Information
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  supplierProductCode: { type: String },

  // Additional Details
  manufacturer: { type: String },
  modelName: { type: String },
  color: { type: String },
  material: { type: String },
  speciality: { type: String },
  tasteFragrance: { type: String },

  // Images
  imageUrl: { type: String },
  imagePublicId: { type: String },
  galleryImages: [{
    url: { type: String },
    publicId: { type: String }
  }],

  // Product Settings
  publishOnStore: { type: Boolean, default: true },
  allowPurchase: { type: Boolean, default: true },
  allowSales: { type: Boolean, default: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },

  // Legacy fields for existing modules
  price: { type: Number },
  cost: { type: Number },
  stock: { type: Number, default: 0 },
  minStock: { type: Number, default: 5 },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  image: { type: String },
  currentStock: { type: Number, default: 0 },

}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
