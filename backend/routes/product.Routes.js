const express = require("express")
const { protect, optionalAuth } = require("../middleware/auth.Middleware")
const { validatePagination, validateObjectId, handleValidationErrors } = require("../middleware/validation.Middleware")
const cloudinaryService = require("../services/cloudinary.Service")
const {
  getAllProducts,
  getProductById,
  getProductBySlug,
  searchProducts,
  getProductsByCategory,
  getFeaturedProducts,
  getRelatedProducts,
  addProductReview,
  getProductReviews,
  updateProductReview,
  deleteProductReview,
} = require("../controllers/product.Controller")

const router = express.Router()

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get("/", getAllProducts)

// @route   GET /api/products/search
// @desc    Search products
// @access  Public
router.get("/search", validatePagination, handleValidationErrors, searchProducts)

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get("/featured", getFeaturedProducts)

// @route   GET /api/products/category/:categoryId
// @desc    Get products by category
// @access  Public
router.get(
  "/category/:categoryId",
  validateObjectId("categoryId"),
  handleValidationErrors,
  validatePagination,
  handleValidationErrors,
  getProductsByCategory,
)

// @route   GET /api/products/:id/related
// @desc    Get related products
// @access  Public
router.get("/:id/related", validateObjectId("id"), handleValidationErrors, getRelatedProducts)

// @route   GET /api/products/slug/:slug
// @desc    Get product by slug
// @access  Public
router.get("/slug/:slug", optionalAuth, getProductBySlug)

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
router.get("/:id", getProductById)

// Product Reviews Routes
// @route   GET /api/products/:id/reviews
// @desc    Get product reviews
// @access  Public
router.get("/:id/reviews", validateObjectId("id"), handleValidationErrors, getProductReviews)

// @route   POST /api/products/:id/reviews
// @desc    Add product review
// @access  Private
router.post(
  "/:id/reviews",
  protect,
  cloudinaryService.getMultipleUploadMiddleware("reviews", "images", 5),
  addProductReview,
)

// @route   PUT /api/products/:id/reviews/:reviewId
// @desc    Update product review
// @access  Private
router.put(
  "/:id/reviews/:reviewId",
  protect,
  validateObjectId("id"),
  handleValidationErrors,
  validateObjectId("reviewId"),
  handleValidationErrors,
  updateProductReview,
)

// @route   DELETE /api/products/:id/reviews/:reviewId
// @desc    Delete product review
// @access  Private
router.delete(
  "/:id/reviews/:reviewId",
  protect,
  validateObjectId("id"),
  handleValidationErrors,
  validateObjectId("reviewId"),
  handleValidationErrors,
  deleteProductReview,
)

module.exports = router
