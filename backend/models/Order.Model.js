const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.ObjectId,
    ref: "Product",
    required: true,
  },
  title: { type: String, required: true },
  image: {
    public_id: String,
    url: String,
  },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  variant: {
    color: String,
    size: String,
  },
  sku: String,
  subtotal: { type: Number, required: true },
});

const customerInfoSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  phone: { type: String, required: true },
});

const shippingAddressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  addressLine1: { type: String, required: true },
  addressLine2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, default: "India" },
});

const paymentInfoSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ["razorpay", "cod", "wallet"],
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "completed", "failed", "refunded"],
    default: "pending",
  },
  transactionId: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  paidAt: Date,
  refundId: String,
  refundAmount: Number,
  refundedAt: Date,
});

const trackingSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
      "returned",
    ],
    default: "pending",
  },
  message: String,
  location: String,
  updatedBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const returnRequestSchema = new mongoose.Schema({
  reason: {
    type: String,
    required: true,
    enum: ["defective", "wrong_item", "not_as_described", "damaged", "other"],
  },
  description: String,
  images: [{ public_id: String, url: String }],
  status: {
    type: String,
    enum: ["requested", "approved", "rejected", "picked_up", "refunded"],
    default: "requested",
  },
  requestedAt: { type: Date, default: Date.now },
  approvedAt: Date,
  rejectedAt: Date,
  rejectionReason: String,
  refundAmount: Number,
  adminNotes: String,
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    customerInfo: customerInfoSchema,
    items: [orderItemSchema],
    shippingAddress: shippingAddressSchema,
    paymentInfo: paymentInfoSchema,
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned",
      ],
      default: "pending",
    },
    itemsPrice: { type: Number, required: true },
    shippingPrice: { type: Number, default: 0 },
    taxPrice: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    couponCode: String,
    totalPrice: { type: Number, required: true },
    tracking: [trackingSchema],
    returnRequest: returnRequestSchema,
    deliveredAt: Date,
    estimatedDelivery: Date,
    shippingCarrier: String,
    trackingNumber: String,
    notes: String,
    cancelReason: String,
    cancelledAt: Date,
    isGift: { type: Boolean, default: false },
    giftMessage: String,
    priority: {
      type: String,
      enum: ["low", "normal", "high", "urgent"],
      default: "normal",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ "paymentInfo.status": 1 });
orderSchema.index({ createdAt: -1 });

// Pre-save middleware to generate order number
orderSchema.pre("save", async function (next) {
  if (!this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `BZ${Date.now()}${(count + 1)
      .toString()
      .padStart(4, "0")}`;
  }
  next();
});

// Method to add tracking update
orderSchema.methods.addTrackingUpdate = function (
  status,
  message,
  location,
  updatedBy
) {
  this.tracking.push({
    status,
    message,
    location,
    updatedBy,
    timestamp: new Date(),
  });

  this.orderStatus = status;

  if (status === "delivered") {
    this.deliveredAt = new Date();
  }

  return this.save();
};

// Method to calculate refund amount
orderSchema.methods.calculateRefundAmount = function () {
  let refundAmount = this.totalPrice;

  // Deduct shipping if not delivered
  if (this.orderStatus !== "delivered") {
    refundAmount -= this.shippingPrice;
  }

  return refundAmount;
};

module.exports = mongoose.model("Order", orderSchema);
