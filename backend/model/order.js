const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    isReviewed: {
      type: Boolean,
      default: false,
    },
  },
  { strict: false }
);

const orderSchema = new mongoose.Schema({
  cart: {
    type: [cartItemSchema],
    required: true,
  },
  shippingAddress: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  shopId: {
    type: String,
    required: true,
  },
  subTotalPrice: {
    type: Number,
    required: true,
  },
  shipping: {
    type: Number,
    default: 0,
  },
  discountPrice: {
    type: Number,
    default: 0,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  paymentInfo: {
    type: mongoose.Schema.Types.Mixed,
  },
  status: {
    type: String,
    default: "Processing",
  },
  deliveredAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Order", orderSchema);
