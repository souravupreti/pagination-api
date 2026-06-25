const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      index: true, // Helpful but we have a compound index below
    },
    price: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// MongoDB Indexes as required
// 1. { updatedAt: -1, _id: -1 } for default pagination/sorting
productSchema.index({ updatedAt: -1, _id: -1 });

// 2. { category: 1, updatedAt: -1, _id: -1 } for filtered pagination
productSchema.index({ category: 1, updatedAt: -1, _id: -1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
