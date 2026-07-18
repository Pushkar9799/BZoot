const express = require("express")
const { protect } = require("../middleware/auth.Middleware")
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  processRefund,
  getPaymentDetails,
  handleWebhook,
} = require("../controllers/payment.Controller")

const router = express.Router()

// @route   POST /api/payment/razorpay/order
// @desc    Create Razorpay order
// @access  Private
router.post("/razorpay/order", createRazorpayOrder)

// @route   POST /api/payment/razorpay/verify
// @desc    Verify Razorpay payment
// @access  Private
router.post("/razorpay/verify", protect, verifyRazorpayPayment)

// @route   POST /api/payment/refund
// @desc    Process refund
// @access  Private
router.post("/refund", protect, processRefund)

// @route   GET /api/payment/:paymentId
// @desc    Get payment details
// @access  Private
router.get("/:paymentId", protect, getPaymentDetails)

// @route   POST /api/payment/webhook
// @desc    Handle Razorpay webhook
// @access  Public (but verified)
router.post("/webhook", handleWebhook)

module.exports = router
