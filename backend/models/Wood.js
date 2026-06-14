const mongoose = require('mongoose');

const woodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Wood name is required'],
      unique: true,
      trim: true,
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: 0,
      default: 0,
    },
    unit: {
      type: String,
      default: 'pieces',
    },
    pricePerUnit: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wood', woodSchema);
