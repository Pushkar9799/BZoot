const Product = require("../models/Product.Model")
const Category = require("../models/Category.Model")
const Order = require("../models/Order.Model")
const { getRedisClient } = require("../config/redis")
const ErrorResponse = require("../utils/errorResponse")

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find(); 
    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params; // only id from param

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json(product); // send raw product JSON
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
exports.getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate("category", "name slug")
      .populate("reviews.user", "firstName lastName avatar")

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Update view count (async, don't wait)
    Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).exec()

    // Check if user has purchased this product
    let hasPurchased = false
    if (req.user) {
      const purchaseCount = await Order.countDocuments({
        user: req.user.id,
        "items.product": product._id,
        orderStatus: "delivered",
      })
      hasPurchased = purchaseCount > 0
    }

    res.status(200).json({
      success: true,
      data: {
        ...product.toObject(),
        hasPurchased,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res, next) => {
  try {
    const { q, page = 1, limit = 12 } = req.query

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      })
    }

    const startIndex = (page - 1) * limit

    // Text search query
    const query = {
      $text: { $search: q },
      isActive: true,
    }

    const total = await Product.countDocuments(query)

    const products = await Product.find(query, { score: { $meta: "textScore" } })
      .populate("category", "name slug")
      .sort({ score: { $meta: "textScore" } })
      .limit(Number.parseInt(limit))
      .skip(startIndex)
      .select("-reviews")

    const pagination = {}
    if (startIndex + Number.parseInt(limit) < total) {
      pagination.next = { page: Number.parseInt(page) + 1, limit: Number.parseInt(limit) }
    }
    if (startIndex > 0) {
      pagination.prev = { page: Number.parseInt(page) - 1, limit: Number.parseInt(limit) }
    }

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pagination,
      query: q,
      data: products,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get products by category
// @route   GET /api/products/category/:categoryId
// @access  Public
exports.getProductsByCategory = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 12
    const startIndex = (page - 1) * limit

    // Check if category exists
    const category = await Category.findById(req.params.categoryId)
    if (!category || !category.isActive) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    const query = {
      category: req.params.categoryId,
      isActive: true,
    }

    // Apply additional filters
    if (req.query.minPrice || req.query.maxPrice) {
      query.basePrice = {}
      if (req.query.minPrice) {
        query.basePrice.$gte = Number.parseFloat(req.query.minPrice)
      }
      if (req.query.maxPrice) {
        query.basePrice.$lte = Number.parseFloat(req.query.maxPrice)
      }
    }

    if (req.query.brand) {
      query.brand = { $in: req.query.brand.split(",") }
    }

    // Build sort
    let sortBy = { createdAt: -1 }
    if (req.query.sortBy) {
      switch (req.query.sortBy) {
        case "price_low":
          sortBy = { basePrice: 1 }
          break
        case "price_high":
          sortBy = { basePrice: -1 }
          break
        case "rating":
          sortBy = { averageRating: -1 }
          break
        case "popular":
          sortBy = { soldCount: -1 }
          break
      }
    }

    const total = await Product.countDocuments(query)

    const products = await Product.find(query)
      .populate("category", "name slug")
      .sort(sortBy)
      .limit(limit)
      .skip(startIndex)
      .select("-reviews")

    const pagination = {}
    if (startIndex + limit < total) {
      pagination.next = { page: page + 1, limit }
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit }
    }

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pagination,
      category: {
        id: category._id,
        name: category.name,
        slug: category.slug,
      },
      data: products,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Number.parseInt(req.query.limit, 10) || 8

    const products = await Product.find({
      isFeatured: true,
      isActive: true,
    })
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("-reviews")

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    const limit = Number.parseInt(req.query.limit, 10) || 6

    // Find related products by category and tags
    const relatedProducts = await Product.find({
      _id: { $ne: req.params.id },
      $or: [{ category: product.brand }, { tags: { $in: product.tags } }],
      isActive: true,
    })
      .populate("category", "name slug")
      .sort({ averageRating: -1, soldCount: -1 })
      .limit(limit)
      .select("-reviews")

    res.status(200).json({
      success: true,
      count: relatedProducts.length,
      data: relatedProducts,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Add product review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body

    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Check if user has already reviewed this product
    const existingReview = product.reviews.find((review) => review.user.toString() === req.user.id)

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      })
    }

    // Check if user has purchased this product
    const hasPurchased = await Order.countDocuments({
      user: req.user.id,
      "items.product": req.params.id,
      orderStatus: "delivered",
    })

    // Handle uploaded images
    const images = []
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        images.push({
          public_id: file.filename,
          url: file.path,
        })
      }
    }

    // Add review
    const review = {
      user: req.user.id,
      rating: Number.parseInt(rating),
      comment,
      images,
      isVerifiedPurchase: hasPurchased > 0,
    }

    product.reviews.push(review)

    // Update average rating
    await product.updateAverageRating()

    // Clear cache
    const redisClient = getRedisClient()
    if (redisClient) {
      await redisClient.del(`product:${req.params.id}`)
    }

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: review,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get product reviews
// @route   GET /api/products/:id/reviews
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 10
    const startIndex = (page - 1) * limit

    const product = await Product.findById(req.params.id).populate({
      path: "reviews.user",
      select: "firstName lastName avatar",
    })

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Sort reviews by date (newest first)
    const sortedReviews = product.reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    // Apply pagination
    const paginatedReviews = sortedReviews.slice(startIndex, startIndex + limit)

    const pagination = {}
    if (startIndex + limit < sortedReviews.length) {
      pagination.next = { page: page + 1, limit }
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit }
    }

    // Calculate rating distribution
    const ratingDistribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    }

    product.reviews.forEach((review) => {
      ratingDistribution[review.rating]++
    })

    res.status(200).json({
      success: true,
      count: paginatedReviews.length,
      total: sortedReviews.length,
      pagination,
      averageRating: product.averageRating,
      ratingDistribution,
      data: paginatedReviews,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Update product review
// @route   PUT /api/products/:id/reviews/:reviewId
// @access  Private
exports.updateProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body

    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    const review = product.reviews.id(req.params.reviewId)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      })
    }

    // Check if user owns this review
    if (review.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this review",
      })
    }

    // Update review
    if (rating) review.rating = Number.parseInt(rating)
    if (comment) review.comment = comment

    await product.save()

    // Update average rating
    await product.updateAverageRating()

    // Clear cache
    const redisClient = getRedisClient()
    if (redisClient) {
      await redisClient.del(`product:${req.params.id}`)
    }

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete product review
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
exports.deleteProductReview = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    const review = product.reviews.id(req.params.reviewId)

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      })
    }

    // Check if user owns this review or is admin
    if (review.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      })
    }

    // Delete review images from Cloudinary
    const cloudinaryService = require("../services/cloudinaryService")
    for (const image of review.images) {
      await cloudinaryService.deleteImage(image.public_id)
    }

    // Remove review
    review.remove()
    await product.save()

    // Update average rating
    await product.updateAverageRating()

    // Clear cache
    const redisClient = getRedisClient()
    if (redisClient) {
      await redisClient.del(`product:${req.params.id}`)
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}
