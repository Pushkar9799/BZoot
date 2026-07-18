const User = require("../models/User.Model")
const Product = require("../models/Product.Model")
const Order = require("../models/Order.Model")
const Coupon = require("../models/Coupon.Model")
const ErrorResponse = require("../utils/errorResponse")

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
       res.status(200).json({
      success: true,
      data: null,
    })
  }
}

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
    }

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach((key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key])

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get user addresses
// @route   GET /api/user/addresses
// @access  Private
exports.getAddresses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    res.status(200).json({
      success: true,
      data: user.addresses,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Add new address
// @route   POST /api/user/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const newAddress = {
      type: req.body.type || "home",
      fullName: req.body.fullName,
      phone: req.body.phone,
      addressLine1: req.body.addressLine1,
      addressLine2: req.body.addressLine2 || "",
      city: req.body.city,
      state: req.body.state,
      pincode: req.body.pincode,
      country: req.body.country || "India",
      isDefault: req.body.isDefault || false,
    };

    // If no addresses exist or this one is marked as default, reset others
    if (user.addresses.length === 0 || newAddress.isDefault) {
      user.addresses.forEach((addr) => (addr.isDefault = false));
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json({
      success: true,
      data: user.addresses,
      message: "Address added successfully",
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Update address
// @route   PUT /api/user/addresses/:id
// @access  Private
exports.updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    const address = user.addresses.id(req.params.id)

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      })
    }

    // If marking as default, remove default from others
    if (req.body.isDefault) {
      user.addresses.forEach((addr) => (addr.isDefault = false))
    }

    Object.assign(address, req.body)
    await user.save()

    res.status(200).json({
      success: true,
      data: user.addresses,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete address
// @route   DELETE /api/user/addresses/:id
// @access  Private
exports.deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" })
    }

    const addressIndex = user.addresses.findIndex(
      (addr) => addr._id.toString() === req.params.id
    )

    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      })
    }

    const wasDefault = user.addresses[addressIndex].isDefault

    user.addresses.splice(addressIndex, 1)

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true
    }

    await user.save()

    res.status(200).json({
      success: true,
      data: user.addresses,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get user cart
// @route   GET /api/user/cart
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "cart.product",
      select: "title basePrice variants totalStock isActive",
    })

    // Filter out inactive products and calculate totals
    const activeCartItems = user.cart.filter((item) => item.product && item.product.isActive)

    let subtotal = 0
    const cartItems = activeCartItems.map((item) => {
      const itemTotal = item.product.basePrice * item.quantity
      subtotal += itemTotal

      return {
        _id: item._id,
        product: item.product,
        quantity: item.quantity,
        variant: item.variant,
        itemTotal,
        addedAt: item.addedAt,
      }
    })

    res.status(200).json({
      success: true,
      data: {
        items: cartItems,
        itemCount: cartItems.length,
        subtotal,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Add item to cart
// @route   POST /api/user/cart
// @access  Private
exports.addToCart = async (req, res, next) => {
  console.log(req.body);
  try {
    const { productId, quantity = 1, color,size} = req.body;
    // console.log(productId)
    // console.log(quantity)
    // console.log(color);
    // console.log(size);

    // Validate quantity
    const qty = Number(quantity);
    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive number",
      });
    }

    // Check if product exists and is active
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found or inactive",
      });
    }

    const user = await User.findById(req.user.id);

    // Check if item already exists in cart
    const existingItemIndex = user.cart.findIndex(
      (item) =>
        item.product.toString() === productId &&
        item.variant.color === color &&
        item.variant.size ===size
    );
    console.log(existingItemIndex);
    if (existingItemIndex > -1) {

      user.cart[existingItemIndex].quantity= qty;
    } else {
  
      user.cart.push({
        product: productId,
        quantity: qty,
        variant: {
          color: color,
          size: size,
        },
        addedAt: new Date(),
      });
    }

    await user.save();

    // Populate cart products for response
    await user.populate({
      path: "cart.product",
      select: "title basePrice variants totalStock isActive",
    });

    res.status(200).json({
      success: true,
      data: user.cart,
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Update cart item quantity
// @route   PUT /api/user/cart/:productId
// @access  Private
exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity, variant } = req.body
    const user = await User.findById(req.user.id)

    const cartItem = user.cart.find(
      (item) =>
        item.product.toString() === req.params.productId && JSON.stringify(item.variant) === JSON.stringify(variant),
    )

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      })
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or negative
      user.cart = user.cart.filter((item) => item._id.toString() !== cartItem._id.toString())
    } else {
      cartItem.quantity = quantity
    }

    await user.save()

    res.status(200).json({
      success: true,
      data: user.cart,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Remove item from cart
// @route   DELETE /api/user/cart/:productId
// @access  Private
exports.removeFromCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    user.cart = user.cart.filter((item) => item.product.toString() !== req.params.productId)

    await user.save()

    res.status(200).json({
      success: true,
      data: user.cart,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Clear cart
// @route   DELETE /api/user/cart
// @access  Private
// controllers/cartController.js

// controllers/cartController.js

exports.deleteCartItem = async (req, res, next) => {
  try {
    console.log(req.body);
    const { productId, color, size } = req.body;

    // Validate input
    if (!productId || !color || !size) {
      return res.status(400).json({
        success: false,
        message: "productId, color, and size are required",
      });
    }

    // Find the user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const originalLength = user.cart.length;

    // Remove the matching item
    user.cart = user.cart.filter(
      (item) =>
        item.product.toString() !== productId ||
        item.variant.color !== color ||
        item.variant.size !== size
    );

    // If no item was removed
    if (user.cart.length === originalLength) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    // Save updated cart
    await user.save();

    res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart: user.cart,
    });
  } catch (error) {
    console.error("Error deleting cart item:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};



// @desc    Apply coupon
// @route   POST /api/user/coupon
// @access  Private
exports.applyCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    })

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code",
      })
    }

    if (!coupon.isValid()) {
      return res.status(400).json({
        success: false,
        message: "Coupon is expired or usage limit exceeded",
      })
    }

    // Check if user has already used this coupon
    const userUsageCount = await Order.countDocuments({
      user: req.user.id,
      couponCode: code.toUpperCase(),
    })

    if (userUsageCount >= coupon.userUsageLimit) {
      return res.status(400).json({
        success: false,
        message: "You have already used this coupon",
      })
    }

    const discount = coupon.calculateDiscount(orderAmount)

    if (discount === 0) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minimumOrderAmount} required`,
      })
    }

    res.status(200).json({
      success: true,
      data: {
        coupon: {
          code: coupon.code,
          type: coupon.type,
          value: coupon.value,
          description: coupon.description,
        },
        discount,
        finalAmount: orderAmount - discount,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Remove coupon
// @route   DELETE /api/user/coupon
// @access  Private
exports.removeCoupon = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Coupon removed successfully",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get user orders
// @route   GET /api/user/orders
// @access  Private
exports.getOrders = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 10
    const startIndex = (page - 1) * limit

    const total = await Order.countDocuments({ user: req.user.id })

    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex)
      .populate("items.product", "title slug")

    const pagination = {}

    if (startIndex + limit < total) {
      pagination.next = {
        page: page + 1,
        limit,
      }
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      }
    }

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      pagination,
      data: orders,
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Add to wishlist
// @route   POST /api/user/wishlist
// @access  Private
exports.addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body

    // Check if product exists
    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    const user = await User.findById(req.user.id)

    // Check if already in wishlist
    if (user.wishlist.includes(productId)) {
      return res.status(400).json({
        success: false,
        message: "Product already in wishlist",
      })
    }

    user.wishlist.push(productId)
    await user.save()

    res.status(200).json({
      success: true,
      message: "Product added to wishlist",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Remove from wishlist
// @route   DELETE /api/user/wishlist/:productId
// @access  Private
exports.removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    user.wishlist = user.wishlist.filter((item) => item.toString() !== req.params.productId)

    await user.save()

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get wishlist
// @route   GET /api/user/wishlist
// @access  Private
exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "wishlist",
      select: "title slug basePrice comparePrice variants averageRating totalReviews isActive",
      match: { isActive: true },
    })

    res.status(200).json({
      success: true,
      count: user.wishlist.length,
      data: user.wishlist,
    })
  } catch (error) {
    next(error)
  }
}
