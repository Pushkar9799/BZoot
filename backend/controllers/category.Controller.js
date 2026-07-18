const Category = require("../models/Category.Model")
const Product = require("../models/Product.Model")
const { getRedisClient } = require("../config/redis")
const ErrorResponse = require("../utils/errorResponse")

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getAllCategories = async (req, res, next) => {
  try {
    // Try to get from cache first
    const redisClient = getRedisClient()
    let categories = null

    if (redisClient) {
      const cached = await redisClient.get("categories:all")
      if (cached) {
        categories = JSON.parse(cached)
      }
    }

    if (!categories) {
      const page = Number.parseInt(req.query.page, 10) || 1
      const limit = Number.parseInt(req.query.limit, 10) || 50
      const startIndex = (page - 1) * limit

      // Build query
      const query = { isActive: true }

      // Parent category filter
      if (req.query.parent) {
        query.parent = req.query.parent === "null" ? null : req.query.parent
      }

      const total = await Category.countDocuments(query)

      categories = await Category.find(query)
        .populate("parent", "name slug")
        .sort({ sortOrder: 1, name: 1 })
        .limit(limit)
        .skip(startIndex)

      // Update product count for each category
      for (const category of categories) {
        const productCount = await Product.countDocuments({
          category: category._id,
          isActive: true,
        })
        category.productCount = productCount
        await category.save()
      }

      const pagination = {}
      if (startIndex + limit < total) {
        pagination.next = { page: page + 1, limit }
      }
      if (startIndex > 0) {
        pagination.prev = { page: page - 1, limit }
      }

      const result = {
        success: true,
        count: categories.length,
        total,
        pagination,
        data: categories,
      }

      // Cache for 1 hour
      if (redisClient) {
        await redisClient.setEx("categories:all", 3600, JSON.stringify(result))
      }

      return res.status(200).json(result)
    }

    res.status(200).json(categories)
  } catch (error) {
    next(error)
  }
}

// @desc    Get category by ID
// @route   GET /api/categories/:id
// @access  Public
exports.getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate("parent", "name slug")

    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    // Get subcategories
    const subcategories = await Category.find({
      parent: category._id,
      isActive: true,
    }).sort({ sortOrder: 1, name: 1 })

    // Update product count
    const productCount = await Product.countDocuments({
      category: category._id,
      isActive: true,
    })

    res.status(200).json({
      success: true,
      data: {
        ...category.toObject(),
        productCount,
        subcategories,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get category by slug
// @route   GET /api/categories/slug/:slug
// @access  Public
exports.getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      slug: req.params.slug,
      isActive: true,
    }).populate("parent", "name slug")

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    // Get subcategories
    const subcategories = await Category.find({
      parent: category._id,
      isActive: true,
    }).sort({ sortOrder: 1, name: 1 })

    // Update product count
    const productCount = await Product.countDocuments({
      category: category._id,
      isActive: true,
    })

    res.status(200).json({
      success: true,
      data: {
        ...category.toObject(),
        productCount,
        subcategories,
      },
    })
  } catch (error) {
    next(error)
  }
}
