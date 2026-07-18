const express = require("express")
const { validatePagination, handleValidationErrors } = require("../middleware/validation.Middleware")
const { getAllCategories, getCategoryById, getCategoryBySlug } = require("../controllers/category.Controller")

const router = express.Router()

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get("/", validatePagination, handleValidationErrors, getAllCategories)

// @route   GET /api/categories/:id
// @desc    Get category by ID
// @access  Public
router.get("/:id", getCategoryById)

// @route   GET /api/categories/slug/:slug
// @desc    Get category by slug
// @access  Public
router.get("/slug/:slug", getCategoryBySlug)

module.exports = router
