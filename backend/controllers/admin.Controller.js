const User = require("../models/User.Model")
const Product = require("../models/Product.Model")
const Order = require("../models/Order.Model")
const Coupon = require("../models/Coupon.Model")
const Category = require("../models/Category.Model")
const ErrorResponse = require("../utils/errorResponse")
const moment = require("moment")

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboard = async (req, res, next) => {
  try {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0)

    // Get basic counts
    const totalUsers = await User.countDocuments({ role: "user" })
    const totalProducts = await Product.countDocuments({ isActive: true })
    const totalOrders = await Order.countDocuments()
    const pendingOrders = await Order.countDocuments({ orderStatus: "pending" })

    // Revenue calculations
    const currentMonthRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
          "paymentInfo.status": "completed",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
        },
      },
    ])

    const lastMonthRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
          "paymentInfo.status": "completed",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
        },
      },
    ])

    // Recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("user", "firstName lastName email")
      .select("orderNumber totalPrice orderStatus createdAt")

    // Top selling products
    const topProducts = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalSold: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.subtotal" },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $project: {
          title: "$product.title",
          totalSold: 1,
          revenue: 1,
        },
      },
    ])

    // User growth (last 7 days)
    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          role: "user",
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    const currentRevenue = currentMonthRevenue[0]?.total || 0
    const lastRevenue = lastMonthRevenue[0]?.total || 0
    const revenueGrowth = lastRevenue > 0 ? ((currentRevenue - lastRevenue) / lastRevenue) * 100 : 0

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProducts,
          totalOrders,
          pendingOrders,
          currentMonthRevenue: currentRevenue,
          revenueGrowth: Math.round(revenueGrowth * 100) / 100,
        },
        recentOrders,
        topProducts,
        userGrowth,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'user' });
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password -passwordResetToken -phoneVerificationOTP")

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    // Get user's order statistics
    const orderStats = await Order.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$totalPrice" },
          avgOrderValue: { $avg: "$totalPrice" },
        },
      },
    ])

    const recentOrders = await Order.find({ user: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("orderNumber totalPrice orderStatus createdAt")

    res.status(200).json({
      success: true,
      data: {
        user,
        stats: orderStats[0] || { totalOrders: 0, totalSpent: 0, avgOrderValue: 0 },
        recentOrders,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body

    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true, runValidators: true }).select(
      "-password",
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    // Check if user has active orders
    const activeOrders = await Order.countDocuments({
      user: req.params.id,
      orderStatus: { $in: ["pending", "confirmed", "processing", "shipped"] },
    })

    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete user with active orders",
      })
    }

    await User.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find(); // No populate
    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "firstName lastName email phone")
      .populate("items.product", "title slug")

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, message, location, trackingNumber, shippingCarrier } = req.body

    const order = await Order.findById(req.params.id).populate("user", "firstName lastName email phone")

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    // Add tracking update
    await order.addTrackingUpdate(status, message, location, req.user.id)

    // Update additional fields if provided
    if (trackingNumber) order.trackingNumber = trackingNumber
    if (shippingCarrier) order.shippingCarrier = shippingCarrier

    await order.save()

    // Send notifications
    const twilioService = require("../services/twilio.Service")
    const emailService = require("../services/email.Service")

    // Send SMS notification
    if (order.user.phone && order.user.isPhoneVerified) {
      await twilioService.sendOrderStatusUpdate(order.user.phone, order.orderNumber, status)
    }

    // Send email notification
    if (order.user.email && order.user.isEmailVerified) {
      await emailService.sendOrderStatusUpdateEmail(order.user.email, order, status)
    }

    res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    next(error)
  }
}





// @desc    Get all products for admin
// @route   GET /api/admin/products
// @access  Private/Admin
exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
}


// @desc    Create new product
// @route   POST /api/admin/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;

    // Parse variants JSON string to object array
    if (req.body.variants) {
      req.body.variants = JSON.parse(req.body.variants);
    } else {
      req.body.variants = [];
    }

    // Process images from req.files
       if (req.files && req.files.length > 0) {
      req.body.images = req.files.map(file => ({
        public_id: file.filename || file.originalname,
        url: file.path || file.location, // <- this should be the Cloudinary URL
      }));
    } else {
      req.body.images = [];
    }

    // Create product document
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};



// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    console.log(req.body);

    // Parse variants if sent as a string
   if (req.body.variants && typeof req.body.variants === "string") {
  console.log("Raw variants string from frontend:", req.body.variants);
  try {
    req.body.variants = JSON.parse(req.body.variants);
    console.log("Parsed variants object:", req.body.variants);
  } catch (err) {
    console.error("Failed to parse variants JSON:", err);
    return res.status(400).json({ success: false, message: "Invalid variants JSON" });
  }
}



    // Update variants
    if (Array.isArray(req.body.variants)) {
  const incomingVariants = req.body.variants.filter(v => v.color);
  console.log("Incoming Variants:", incomingVariants);

  product.variants = incomingVariants.map((newVariant) => {
    const existingVariant = product.variants.find(v => v.color === newVariant.color);
    console.log(`Processing variant color: ${newVariant.color}`, { existingVariant });

    if (existingVariant) {
      // Merge sizes
      const updatedSizes = Array.isArray(newVariant.sizes) ? newVariant.sizes : [];
      console.log("Sizes to update/merge:", updatedSizes);

      updatedSizes.forEach((size) => {
        if (!size.size) return;
        const existingSize = existingVariant.sizes.find(s => s.size === size.size);
        if (existingSize) {
          console.log(`Updating existing size: ${size.size}`, { oldStock: existingSize.stock, oldPrice: existingSize.price });
          existingSize.stock = size.stock || 0;
          existingSize.price = size.price || 0;
        } else {
          console.log(`Adding new size: ${size.size}`);
          existingVariant.sizes.push({
            size: size.size,
            stock: size.stock || 0,
            price: size.price || 0,
          });
        }
      });

      console.log("Updated existing variant:", existingVariant);
      return existingVariant;
    } else {
      // New variant
      console.log("Adding new variant:", newVariant.color);
      return {
        color: newVariant.color,
        sizes: Array.isArray(newVariant.sizes) ? newVariant.sizes : [],
      };
    }
  });

  console.log("Final variants array to save:", product.variants);
}


    // Update other fields except skipped keys
    const skipKeys = ["_id", "variants", "images", "createdBy"];
    Object.keys(req.body).forEach((key) => {
      if (!skipKeys.includes(key)) {
        product[key] = req.body[key];
      }
    });

    // Handle uploaded images (append)
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        public_id: file.filename,
        url: file.path,
      }));
      product.images = product.images ? product.images.concat(newImages) : newImages;
    }

    await product.save();

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.error("Update Product Error:", error);
    next(error);
  }
};



// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if product is in any active orders
    const activeOrders = await Order.countDocuments({
      "items.product": productId,
      orderStatus: { $in: ["pending", "confirmed", "processing", "shipped"] },
    });

    if (activeOrders > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete product with active orders. Deactivate instead.",
      });
    }

    // Delete images at product level
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        try {
          await cloudinaryService.deleteImage(image.public_id);
        } catch (error) {
          console.error("Error deleting product image from Cloudinary:", image.public_id, error);
        }
      }
    }

    // Delete images inside variants (if any)
    if (product.variants && product.variants.length > 0) {
      for (const variant of product.variants) {
        if (variant.images && variant.images.length > 0) {
          for (const image of variant.images) {
            try {
              await cloudinaryService.deleteImage(image.public_id);
            } catch (error) {
              console.error("Error deleting variant image from Cloudinary:", image.public_id, error);
            }
          }
        }
      }
    }

    // Delete product from DB
    await Product.findByIdAndDelete(productId);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteProduct:", error);
    next(error);
  }
};


// @desc    Get all coupons
// @route   GET /api/admin/coupons
// @access  Private/Admin
exports.getAllCoupons = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 20
    const startIndex = (page - 1) * limit

    // Build query
    const query = {}

    if (req.query.status) {
      query.isActive = req.query.status === "active"
    }

    if (req.query.search) {
      query.code = { $regex: req.query.search, $options: "i" }
    }

    const total = await Coupon.countDocuments(query)

    const coupons = await Coupon.find(query)
      .populate("createdBy", "firstName lastName")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex)

    const pagination = {}
    if (startIndex + limit < total) {
      pagination.next = { page: page + 1, limit }
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit }
    }

    res.status(200).json({
      success: true,
      count: coupons.length,
      total,
      pagination,
      data: coupons,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Create new coupon
// @route   POST /api/admin/coupons
// @access  Private/Admin
exports.createCoupon = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id
    req.body.code = req.body.code.toUpperCase()

    const coupon = await Coupon.create(req.body)

    res.status(201).json({
      success: true,
      data: coupon,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Update coupon
// @route   PUT /api/admin/coupons/:id
// @access  Private/Admin
exports.updateCoupon = async (req, res, next) => {
  try {
    if (req.body.code) {
      req.body.code = req.body.code.toUpperCase()
    }

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      })
    }

    res.status(200).json({
      success: true,
      data: coupon,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
// @access  Private/Admin
exports.deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id)

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      })
    }

    await Coupon.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res, next) => {
  try {
    const { period = "30d" } = req.query

    let startDate
    switch (period) {
      case "7d":
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        break
      case "30d":
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        break
      case "90d":
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
        break
      case "1y":
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }

    // Sales analytics
    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          "paymentInfo.status": "completed",
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ])

    // Category wise sales
    const categoryData = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, "paymentInfo.status": "completed" } },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $lookup: {
          from: "categories",
          localField: "product.category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $group: {
          _id: "$category.name",
          revenue: { $sum: "$items.subtotal" },
          quantity: { $sum: "$items.quantity" },
        },
      },
      { $sort: { revenue: -1 } },
    ])

    // Order status distribution
    const orderStatusData = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ])

    res.status(200).json({
      success: true,
      data: {
        salesData,
        categoryData,
        orderStatusData,
        period,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private/Admin
exports.getAuditLogs = async (req, res, next) => {
  try {
    // This would typically come from a separate audit log collection
    // For now, we'll return recent admin activities from orders
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 50
    const startIndex = (page - 1) * limit

    const auditLogs = await Order.find({
      "tracking.updatedBy": { $exists: true },
    })
      .populate("tracking.updatedBy", "firstName lastName email")
      .populate("user", "firstName lastName email")
      .sort({ "tracking.timestamp": -1 })
      .limit(limit)
      .skip(startIndex)
      .select("orderNumber tracking user")

    // Transform data for audit log format
    const logs = []
    auditLogs.forEach((order) => {
      order.tracking.forEach((track) => {
        if (track.updatedBy) {
          logs.push({
            _id: `${order._id}_${track._id}`,
            action: `Order status updated to ${track.status}`,
            resource: "Order",
            resourceId: order._id,
            orderNumber: order.orderNumber,
            performedBy: track.updatedBy,
            timestamp: track.timestamp,
            details: {
              status: track.status,
              message: track.message,
              location: track.location,
            },
          })
        }
      })
    })

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs.slice(0, limit),
    })
  } catch (error) {
    next(error)
  }
}
