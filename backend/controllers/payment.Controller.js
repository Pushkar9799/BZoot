const crypto = require("crypto")
const Order = require("../models/Order.Model")
const User = require("../models/User.Model")
const razorpayService = require("../services/razorpay.Service")
const twilioService = require("../services/twilio.Service")
const emailService = require("../services/email.Service")
const ErrorResponse = require("../utils/errorResponse")
const Product = require("../models/Product.Model")

// @desc    Create Razorpay order
// @route   POST /api/payment/razorpay/order
// @access  Private
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    console.log(orderId);

    if (!orderId) {
      return next(new ErrorResponse("Order ID is required", 400));
    }

    const order = await Order.findById(orderId).populate("user", "firstName lastName email phone isPhoneVerified isEmailVerified");
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order._id.toString() !== req.body. orderId ) {
      return res.status(403).json({ success: false, message: "Not authorized to access this order" });
    }

    if (order.paymentInfo.status === "completed") {
      return res.status(400).json({ success: false, message: "Order is already paid" });
    }

    const razorpayOrder = await razorpayService.createOrder((order.totalPrice), "INR", order.orderNumber || "receipt");

    order.paymentInfo.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(200).json({
      success: true,
      razorpayOrder,
      razorpayKey: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payment/razorpay/verify
// @access  Private
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
    (req.body);

    const order = await Order.findById(orderId).populate("user", "firstName lastName email phone isPhoneVerified isEmailVerified");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Not authorized to access this order" });
    }

    if (order.paymentInfo.status === "completed") {
      return res.status(400).json({ success: false, message: "Payment already completed" });
    }

    const isValidSignature = razorpayService.verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );
    (isValidSignature);

    if (!isValidSignature) {
      order.paymentInfo.status = "failed";
      await order.save();

      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    const paymentDetails = await razorpayService.getPayment(razorpay_payment_id);

    if (!paymentDetails.success) {
      return res.status(500).json({ success: false, message: "Failed to fetch payment details" });
    }

    order.paymentInfo.status = "completed";
    order.paymentInfo.razorpayPaymentId = razorpay_payment_id;
    order.paymentInfo.razorpaySignature = razorpay_signature;
    order.paymentInfo.transactionId = razorpay_payment_id;
    order.paymentInfo.paidAt = new Date();
    order.orderStatus = "confirmed";

    await order.addTrackingUpdate("confirmed", "Payment confirmed and order placed successfully");

    const user = await User.findById(req.user.id);
    user.cart = [];
    await user.save();

    try {
      if (order.user.phone && order.user.isPhoneVerified) {
        await twilioService.sendOrderConfirmation(order.user.phone, order.orderNumber);
      }

      if (order.user.email && order.user.isEmailVerified) {
        await emailService.sendOrderConfirmationEmail(order.user.email, order);
      }
    } catch (notificationError) {
      console.error("Notification error:", notificationError);
    }

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: {
        order,
        paymentDetails: paymentDetails.payment,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Process refund
// @route   POST /api/payment/refund
// @access  Private
exports.processRefund = async (req, res, next) => {
  try {
    const { orderId, amount, reason } = req.body

    // Find the order
    const order = await Order.findById(orderId).populate("user", "firstName lastName email phone")

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    // Check if user is admin or order owner
    if (req.user.role !== "admin" && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to process refund for this order",
      })
    }

    // Check if order is paid
    if (order.paymentInfo.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Order is not paid, cannot process refund",
      })
    }

    // Check if already refunded
    if (order.paymentInfo.status === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Order is already refunded",
      })
    }

    // Calculate refund amount
    const refundAmount = amount || order.calculateRefundAmount()

    if (refundAmount > order.totalPrice) {
      return res.status(400).json({
        success: false,
        message: "Refund amount cannot exceed order total",
      })
    }

    // Process refund with Razorpay
    const refundResult = await razorpayService.createRefund(order.paymentInfo.razorpayPaymentId, refundAmount, {
      reason: reason || "Customer request",
      order_id: order.orderNumber,
    })

    if (!refundResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to process refund",
        error: refundResult.error,
      })
    }

    // Update order payment information
    order.paymentInfo.status = "refunded"
    order.paymentInfo.refundId = refundResult.refund.id
    order.paymentInfo.refundAmount = refundAmount
    order.paymentInfo.refundedAt = new Date()

    // Update order status
    order.orderStatus = "cancelled"
    order.cancelReason = reason || "Refund processed"
    order.cancelledAt = new Date()

    // Add tracking update
    await order.addTrackingUpdate(
      "cancelled",
      `Order cancelled and refund of ₹${refundAmount} processed`,
      null,
      req.user.id,
    )

    // Send refund confirmation notifications
    try {
      // Send SMS
      if (order.user.phone && order.user.isPhoneVerified) {
        await twilioService.sendOrderStatusUpdate(order.user.phone, order.orderNumber, "cancelled")
      }

      // Send email
      if (order.user.email && order.user.isEmailVerified) {
        await emailService.sendOrderStatusUpdateEmail(order.user.email, order, "cancelled")
      }
    } catch (notificationError) {
      console.error("Notification Error:", notificationError)
    }

    res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      data: {
        order,
        refund: refundResult.refund,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get payment details
// @route   GET /api/payment/:paymentId
// @access  Private
exports.getPaymentDetails = async (req, res, next) => {
  try {
    const { paymentId } = req.params

    // Get payment details from Razorpay
    const paymentDetails = await razorpayService.getPayment(paymentId)

    if (!paymentDetails.success) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      })
    }

    // Find associated order
    const order = await Order.findOne({
      "paymentInfo.razorpayPaymentId": paymentId,
    }).populate("user", "firstName lastName email")

    // Check if user is authorized to view this payment
    if (req.user.role !== "admin" && (!order || order.user._id.toString() !== req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this payment",
      })
    }

    // Get refund details if any
    let refunds = null
    if (paymentDetails.payment.amount_refunded > 0) {
      const refundDetails = await razorpayService.getAllRefunds(paymentId)
      refunds = refundDetails.success ? refundDetails.refunds : null
    }

    res.status(200).json({
      success: true,
      data: {
        payment: paymentDetails.payment,
        order: order
          ? {
              orderNumber: order.orderNumber,
              totalPrice: order.totalPrice,
              orderStatus: order.orderStatus,
            }
          : null,
        refunds,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Handle Razorpay webhook
// @route   POST /api/payment/webhook
// @access  Public (but verified)
exports.handleWebhook = async (req, res, next) => {
  try {
    const webhookSignature = req.headers["x-razorpay-signature"]
    const webhookBody = JSON.stringify(req.body)

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(webhookBody)
      .digest("hex")

    if (webhookSignature !== expectedSignature) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      })
    }

    const { event, payload } = req.body

    switch (event) {
      case "payment.captured":
        await handlePaymentCaptured(payload.payment.entity)
        break

      case "payment.failed":
        await handlePaymentFailed(payload.payment.entity)
        break

      case "refund.processed":
        await handleRefundProcessed(payload.refund.entity)
        break

      case "refund.failed":
        await handleRefundFailed(payload.refund.entity)
        break

      default:
        (`Unhandled webhook event: ${event}`)
    }

    res.status(200).json({ success: true })
  } catch (error) {
    console.error("Webhook Error:", error)
    res.status(500).json({ success: false, message: "Webhook processing failed" })
  }
}

// Helper function to handle payment captured
const handlePaymentCaptured = async (payment) => {
  try {
    const order = await Order.findOne({
      "paymentInfo.razorpayOrderId": payment.order_id,
    }).populate("user", "firstName lastName email phone")

    if (order && order.paymentInfo.status !== "completed") {
      order.paymentInfo.status = "completed"
      order.paymentInfo.razorpayPaymentId = payment.id
      order.paymentInfo.paidAt = new Date(payment.created_at * 1000)
      order.orderStatus = "confirmed"

      await order.addTrackingUpdate("confirmed", "Payment captured successfully", null, null)

      // Send notifications
      if (order.user.phone && order.user.isPhoneVerified) {
        await twilioService.sendOrderConfirmation(order.user.phone, order.orderNumber)
      }

      if (order.user.email && order.user.isEmailVerified) {
        await emailService.sendOrderConfirmationEmail(order.user.email, order)
      }
    }
  } catch (error) {
    console.error("Error handling payment captured:", error)
  }
}

// Helper function to handle payment failed
const handlePaymentFailed = async (payment) => {
  try {
    const order = await Order.findOne({
      "paymentInfo.razorpayOrderId": payment.order_id,
    })

    if (order) {
      order.paymentInfo.status = "failed"
      await order.save()
    }
  } catch (error) {
    console.error("Error handling payment failed:", error)
  }
}

// Helper function to handle refund processed
const handleRefundProcessed = async (refund) => {
  try {
    const order = await Order.findOne({
      "paymentInfo.razorpayPaymentId": refund.payment_id,
    }).populate("user", "firstName lastName email phone")

    if (order) {
      order.paymentInfo.status = "refunded"
      order.paymentInfo.refundId = refund.id
      order.paymentInfo.refundAmount = refund.amount / 100 // Convert from paise
      order.paymentInfo.refundedAt = new Date(refund.created_at * 1000)

      await order.save()

      // Send refund confirmation
      if (order.user.phone && order.user.isPhoneVerified) {
        await twilioService.sendOrderStatusUpdate(order.user.phone, order.orderNumber, "refunded")
      }
    }
  } catch (error) {
    console.error("Error handling refund processed:", error)
  }
}

// Helper function to handle refund failed
const handleRefundFailed = async (refund) => {
  try {
    ("Refund failed:", refund)
    // Handle refund failure - maybe notify admin or retry
  } catch (error) {
    console.error("Error handling refund failed:", error)
  }
}
