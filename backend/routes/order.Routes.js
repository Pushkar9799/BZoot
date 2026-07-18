const express = require("express")
const { protect } = require("../middleware/auth.Middleware")
const { validateOrder, validateObjectId, handleValidationErrors } = require("../middleware/validation.Middleware")
const {
  createOrder,
  getOrderById,
  trackOrder,
  requestReturn,
  requestRefund,
  cancelOrder,
  getOrderInvoice,
  getOrdersByUser
} = require("../controllers/order.Controller")

const router = express.Router()

// All routes require authentication
router.use(protect)

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post("/create",createOrder)

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get("/:id", validateObjectId("id"), handleValidationErrors, getOrderById)

router.get('/user/:userId', getOrdersByUser);

// @route   GET /api/orders/track/:orderId
// @desc    Track order status
// @access  Private
router.get("/track/:orderId", trackOrder)

// @route   POST /api/orders/return/:id
// @desc    Request return
// @access  Private
router.post("/:id/return", validateObjectId("id"), handleValidationErrors, requestReturn)

// @route   POST /api/orders/refund/:id
// @desc    Request refund
// @access  Private
router.post("/:id/refund", validateObjectId("id"), handleValidationErrors, requestRefund)

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.put("/:id/cancel", validateObjectId("id"), handleValidationErrors, cancelOrder)

// @route   GET /api/orders/:id/invoice
// @desc    Get order invoice
// @access  Private
router.get("/:id/invoice", validateObjectId("id"), handleValidationErrors, getOrderInvoice)

module.exports = router
