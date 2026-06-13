const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    planFile: {
      type: String, // file path or filename
    },
    length: {
      type: Number,
      required: true,
    },
    width: {
      type: Number,
      required: true,
    },
    calculatedRequirements: [
      {
        componentKey: String,
        componentLabel: String,
        requiredQty: Number,
        unit: String,
        woodOptions: [String],
        selectedWood: String,
        availableWood: [
          {
            name: String,
            quantity: Number,
            isSufficient: Boolean,
          },
        ],
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'fulfilled', 'cancelled'],
      default: 'pending',
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
