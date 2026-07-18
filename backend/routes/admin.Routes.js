const express = require("express")
const { protect, authorize } = require("../middleware/auth.Middleware")
const cloudinaryService = require("../services/cloudinary.Service");
const {
  validateProduct,
  validateCoupon,
  validateObjectId,
  validatePagination,
  handleValidationErrors,
} = require("../middleware/validation.Middleware")
const {
  getDashboard,
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getAnalytics,
  getAuditLogs,
} = require("../controllers/admin.Controller")

const router = express.Router()

const uploadProductImages = cloudinaryService.getMultipleUploadMiddleware("products", "images", 4);

// All routes require admin authentication
router.use(protect, authorize("admin"))

// Dashboard routes
router.get("/dashboard", getDashboard)
router.get("/analytics", getAnalytics)
router.get("/audit-logs", validatePagination, handleValidationErrors, getAuditLogs)

// User management routes
router.get("/users", validatePagination, handleValidationErrors, getAllUsers)
router.get("/users/:id", validateObjectId("id"), handleValidationErrors, getUserById)
router.put("/users/:id/status", validateObjectId("id"), handleValidationErrors, updateUserStatus)
router.delete("/users/:id", deleteUser)

// Order management routes
router.get("/orders", validatePagination, handleValidationErrors, getAllOrders)
router.get("/orders/:id", validateObjectId("id"), handleValidationErrors, getOrderById)
router.put("/orders/:id/status",updateOrderStatus)

// Product management routes
router.get("/products", validatePagination, handleValidationErrors, getAllProducts)
router.post("/products",  uploadProductImages, createProduct)
router.put(
  "/products/:id",
  updateProduct
)
router.delete("/products/:id", deleteProduct)

// Coupon management routes
router.get("/coupons", validatePagination, handleValidationErrors, getAllCoupons)
router.post("/coupons", validateCoupon, handleValidationErrors, createCoupon)
router.put("/coupons/:id",updateCoupon)
router.delete("/coupons/:id", validateObjectId("id"), handleValidationErrors, deleteCoupon)

module.exports = router
