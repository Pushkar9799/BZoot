const mongoose = require("mongoose");
const Order = require("../models/Order.Model");
const Product = require("../models/Product.Model");
const User = require("../models/User.Model");
const Coupon = require("../models/Coupon.Model");
const twilioService = require("../services/twilio.Service");
const emailService = require("../services/email.Service");
const cloudinaryService = require("../services/cloudinary.Service");
const ErrorResponse = require("../utils/errorResponse");

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const generateUniqueOrderNumber = async () => {
  let orderNumber;
  let exists = true;

  while (exists) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `ORD-${timestamp}-${random}`;

    const existing = await Order.findOne({ orderNumber });
    if (!existing) exists = false;
  }

  return orderNumber;
};

// @desc    Create new order
// @route   POST /api/orders/create
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod,
      couponCode,
      notes,
      isGift,
      giftMessage,
    } = req.body;

    // Basic validation
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No items provided for the order",
      });
    }
    // console.log(shippingAddress);
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.addressLine1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Incomplete shipping address" });
    }
    if (
      !paymentMethod ||
      !["razorpay", "cod", "wallet"].includes(paymentMethod)
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid payment method" });
    }

    // Get user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Validate and process order items
    const orderItems = [];
    const computedItems = []; // for coupon eligibility calculations
    let itemsPrice = 0;

    for (const item of items) {
      if (!item?.product || !item?.quantity || item.quantity <= 0) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid item payload" });
      }

      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res
          .status(404)
          .json({
            success: false,
            message: `Product ${item.product} not found or inactive`,
          });
      }

      // Find variant & size
      // console.log(item.variant);
      // console.log(product.variants);
      const variant = product.variants.find(
        (v) => v.color === item.variant?.color
      );
      // console.log(variant);
      if (!variant) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Variant color not found for ${product.title}`,
          });
      }
      const size = variant.sizes.find((s) => s.size === item.variant?.size);
      if (!size) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Variant size not found for ${product.title}`,
          });
      }

      // Stock check
      if (size.stock < item.quantity) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Insufficient stock for ${product.title} - ${variant.color} - ${size.size}`,
          });
      }

      const unitPrice = size.price ?? product.basePrice;
      const subtotal = unitPrice * item.quantity;
      itemsPrice += subtotal;

      orderItems.push({
        product: product._id,
        title: product.title,
        image: product.images?.[0] || null,
        price: unitPrice,
        quantity: item.quantity,
        variant: { color: variant.color, size: size.size },
        sku: product.sku,
        subtotal,
      });

      computedItems.push({
        productId: product._id.toString(),
        categoryId: product.category?.toString?.(),
        subtotal,
      });
    }

    // Pricing
    const shippingPrice = 0; // free shipping policy (adjust if needed)
    const taxPrice = 0; // tax included in prices (adjust if needed)

    let discountAmount = 0;
    let appliedCouponCode = null;

    // Apply coupon if provided
    if (couponCode) {
      let coupon = null;
      if (mongoose.Types.ObjectId.isValid(couponCode)) {
        coupon = await Coupon.findOne({ _id: couponCode, isActive: true });
      } else {
        coupon = await Coupon.findOne({
          code: String(couponCode).toUpperCase(),
          isActive: true,
        });
      }

      if (!coupon || !coupon.isValid()) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid or expired coupon" });
      }

      // First-time user check
      if (coupon.isFirstTimeUser) {
        const previousOrders = await Order.countDocuments({
          user: req.user.id,
        });
        if (previousOrders > 0) {
          return res
            .status(400)
            .json({
              success: false,
              message: "Coupon valid only for first-time users",
            });
        }
      }

      // Per-user usage limit
      const userUsage = await Order.countDocuments({
        user: req.user.id,
        couponCode: coupon.code,
      });
      if (
        coupon.userUsageLimit !== null &&
        userUsage >= coupon.userUsageLimit
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Coupon usage limit reached for this user",
          });
      }

      // Compute eligible amount based on inclusion/exclusion rules
      const includeProducts = (coupon.applicableProducts || []).map((id) =>
        id.toString()
      );
      const includeCategories = (coupon.applicableCategories || []).map((id) =>
        id.toString()
      );
      const excludeProducts = (coupon.excludedProducts || []).map((id) =>
        id.toString()
      );
      const excludeCategories = (coupon.excludedCategories || []).map((id) =>
        id.toString()
      );

      let eligibleAmount = 0;
      for (const ci of computedItems) {
        const isExcluded =
          (excludeProducts.length && excludeProducts.includes(ci.productId)) ||
          (excludeCategories.length &&
            ci.categoryId &&
            excludeCategories.includes(ci.categoryId));
        if (isExcluded) continue;

        let isIncluded = true;
        if (includeProducts.length) {
          isIncluded = includeProducts.includes(ci.productId);
        } else if (includeCategories.length) {
          isIncluded =
            !!ci.categoryId && includeCategories.includes(ci.categoryId);
        }

        if (isIncluded) eligibleAmount += ci.subtotal;
      }

      if (eligibleAmount <= 0) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Coupon does not apply to selected items",
          });
      }

      discountAmount = coupon.calculateDiscount(eligibleAmount);
      if (discountAmount > 0) {
        appliedCouponCode = coupon.code;
      }
    }

    const totalPrice = Math.max(
      0,
      itemsPrice + shippingPrice + taxPrice - discountAmount
    );
    
    function generateOrderNumber() {
      return (
        "ORD-" + Date.now() + "-" + Math.floor(1000 + Math.random() * 9000)
      );
    }

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user.id,
      createdBy: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentInfo: { method: paymentMethod, status: "pending" },
      itemsPrice,
      shippingPrice,
      taxPrice,
      discountAmount,
      couponCode: appliedCouponCode,
      totalPrice,
      notes,
      isGift,
      giftMessage,
      customerInfo: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
      },
      estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Update coupon usage count (best-effort)
    if (appliedCouponCode) {
      try {
        await Coupon.updateOne(
          { code: appliedCouponCode },
          { $inc: { usedCount: 1 } }
        );
      } catch (e) {
        // non-blocking
      }
    }

    // Update product stock
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      const variant = product.variants.find(
        (v) => v.color === item.variant?.color
      );
      if (variant) {
        const size = variant.sizes.find((s) => s.size === item.variant?.size);
        if (size) {
          size.stock = Math.max(0, size.stock - item.quantity);
          product.soldCount += item.quantity;
        }
      }
      await product.save();
    }

    // Initial tracking
    await order.addTrackingUpdate(
      "pending",
      "Order placed successfully",
      null,
      null
    );

    // COD orders are auto-confirmed
    if (paymentMethod === "cod") {
      await order.addTrackingUpdate(
        "confirmed",
        "Order confirmed - Cash on Delivery",
        null,
        null
      );

      // Notifications (best-effort)
      try {
        if (user.phone && user.isPhoneVerified) {
          await twilioService.sendOrderConfirmation(
            user.phone,
            order.orderNumber
          );
        }
        if (user.email && user.isEmailVerified) {
          await emailService.sendOrderConfirmationEmail(user.email, order);
        }
      } catch (notificationError) {
        console.error("Notification Error:", notificationError);
      }
    }

    return res
      .status(201)
      .json({
        success: true,
        message: "Order created successfully",
        data: order,
      });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product", "title slug")
      .populate("user", "firstName lastName phone");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns this order or is admin
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this order",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrdersByUser = async (req, res) => {
  const { userId } = req.params;

  try {
    const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });
    orders;

    if (!orders.length) {
      return res
        .status(404)
        .json({ success: false, message: "No orders found for this user" });
    }

    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Track order status
// @route   GET /api/orders/track/:orderId
// @access  Private
exports.trackOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId).select(
      "orderNumber orderStatus tracking estimatedDelivery customerInfo user"
    );
    order;
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      (!order.user || order.user.toString() !== req.user.id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to track this order",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        currentStatus: order.orderStatus,
        estimatedDelivery: order.estimatedDelivery,
        customerInfo: order.customerInfo,
        tracking: (order.tracking || []).sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        ),
      },
    });
  } catch (error) {
    console.error("Track Order Error:", error);
    next(error);
  }
};

// @desc    Request return
// @route   POST /api/orders/:id/return
// @access  Private
exports.requestReturn = async (req, res, next) => {
  try {
    const { reason, description } = req.body;

    // Check if user is authenticated
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    // Fetch order
    const order = await Order.findById(req.params.id).populate(
      "user",
      "firstName lastName phone"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns the order
    if (order.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to return this order",
      });
    }

    // Check if order is delivered
    if (order.orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "Only delivered orders can be returned",
      });
    }

    // Check if deliveredAt exists
    if (!order.deliveredAt) {
      return res.status(400).json({
        success: false,
        message: "Delivery date not found. Cannot process return.",
      });
    }

    // Check if return window is open (within 7 days)
    const returnWindow = 7 * 24 * 60 * 60 * 1000; // 7 days
    const timeSinceDelivery =
      Date.now() - new Date(order.deliveredAt).getTime();

    if (timeSinceDelivery > returnWindow) {
      return res.status(400).json({
        success: false,
        message: "Return window has expired",
      });
    }

    // Check if return already requested
    if (order.returnRequest) {
      return res.status(400).json({
        success: false,
        message: "Return already requested for this order",
      });
    }

    // Handle uploaded images
    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        images.push({
          public_id: file.filename,
          url: file.path,
        });
      }
    }

    // Add return request
    order.returnRequest = {
      reason,
      description,
      images,
      status: "requested",
      requestedAt: new Date(),
    };

    // Add tracking update inline (or use order.addTrackingUpdate() if defined in schema)
    order.tracking = order.tracking || [];
    order.tracking.push({
      status: "return_requested",
      description: "Return request submitted",
      updatedBy: req.user.id,
      updatedAt: new Date(),
    });

    await order.save();

    res.status(200).json({
      success: true,
      message: "Return request submitted successfully",
      data: order.returnRequest,
    });
  } catch (error) {
    console.error("Return request error:", error);
    next(error);
  }
};

// @desc    Request refund
// @route   POST /api/orders/:id/refund
// @access  Private
exports.requestRefund = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to request refund for this order",
      });
    }

    // Check if order is paid
    if (order.paymentInfo.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Only paid orders can be refunded",
      });
    }

    // Check if already refunded
    if (order.paymentInfo.status === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Order is already refunded",
      });
    }

    // For now, just mark as refund requested
    // Admin will process the actual refund
    order.returnRequest = {
      reason: "refund",
      description: reason,
      status: "requested",
      requestedAt: new Date(),
    };

    await order.save();

    res.status(200).json({
      success: true,
      message:
        "Refund request submitted successfully. Admin will process it soon.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns this order
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this order",
      });
    }

    // Check if order can be cancelled
    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled at this stage",
      });
    }

    // Restore product stock
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        const variant = product.variants.find(
          (v) => v.color === item.variant?.color
        );
        if (variant) {
          const size = variant.sizes.find((s) => s.size === item.variant?.size);
          if (size) {
            size.stock += item.quantity;
            product.soldCount -= item.quantity;
          }
        }
        await product.save();
      }
    }

    // Update order status
    order.orderStatus = "cancelled";
    order.cancelReason = reason;
    order.cancelledAt = new Date();

    // If paid, mark for refund
    if (order.paymentInfo.status === "completed") {
      order.paymentInfo.status = "refunded";
    }

    await order.save();

    // Add tracking update
    await order.addTrackingUpdate(
      "cancelled",
      `Order cancelled: ${reason}`,
      null,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order invoice
// @route   GET /api/orders/:id/invoice
// @access  Private
exports.getOrderInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product", "title")
      .populate("user", "firstName lastName phone");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if user owns this order
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this invoice",
      });
    }

    // Generate invoice data
    const invoice = {
      orderNumber: order.orderNumber,
      orderDate: order.createdAt,
      customer: order.customerInfo || {
        name: `${order.user.firstName} ${order.user.lastName}`,
        phone: order.user.phone,
      },
      shippingAddress: order.shippingAddress,
      items: order.items.map((item) => ({
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.subtotal,
        variant: item.variant,
      })),
      pricing: {
        itemsPrice: order.itemsPrice,
        shippingPrice: order.shippingPrice,
        taxPrice: order.taxPrice,
        discountAmount: order.discountAmount,
        totalPrice: order.totalPrice,
      },
      paymentInfo: {
        method: order.paymentInfo.method,
        status: order.paymentInfo.status,
        paidAt: order.paymentInfo.paidAt,
      },
      company: {
        name: "BZoot",
        address: "123 Fashion Street, Mumbai, Maharashtra 400001",
        phone: "+91 9876543210",
        email: "support@bzoot.com",
        gstin: "27ABCDE1234F1Z5",
      },
    };

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    next(error);
  }
};
