const { body, param, query, validationResult } = require("express-validator")

// Handle validation errors
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array(),
    })
  }
  next()
}

// Auth validations
exports.validateOTPLogin = [
  body("phone")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please provide a valid phone number"),
  body("firstName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),
  body("lastName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),
]

exports.validateOTPVerification = [
  body("phone")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please provide a valid phone number"),
  body("otp").isLength({ min: 6, max: 6 }).isNumeric().withMessage("OTP must be 6 digits"),
]

// User validations
exports.validateUpdateProfile = [
  body("firstName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("First name must be between 2 and 50 characters"),
  body("lastName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Last name must be between 2 and 50 characters"),
  body("email").optional().isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("phone")
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please provide a valid phone number"),
]

exports.validateAddress = [
  body("fullName").trim().isLength({ min: 2, max: 100 }).withMessage("Full name must be between 2 and 100 characters"),
  body("phone")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please provide a valid phone number"),
  body("addressLine1")
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage("Address line 1 must be between 5 and 200 characters"),
  body("city").trim().isLength({ min: 2, max: 50 }).withMessage("City must be between 2 and 50 characters"),
  body("state").trim().isLength({ min: 2, max: 50 }).withMessage("State must be between 2 and 50 characters"),
  body("pincode")
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage("Please provide a valid pincode"),
]

// Product validations
exports.validateProduct = [
  body("title").trim().isLength({ min: 5, max: 200 }).withMessage("Product title must be between 5 and 200 characters"),
  body("description").trim().isLength({ min: 20 }).withMessage("Product description must be at least 20 characters"),
  body("category").isMongoId().withMessage("Please provide a valid category ID"),
  body("basePrice").isFloat({ min: 0 }).withMessage("Base price must be a positive number"),
  body("sku").trim().isLength({ min: 3, max: 50 }).withMessage("SKU must be between 3 and 50 characters"),
]

// Order validations
exports.validateOrder = [
  body("items").isArray({ min: 1 }).withMessage("Order must contain at least one item"),
  body("items.*.product").isMongoId().withMessage("Please provide valid product IDs"),
  body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("customerInfo").isObject().withMessage("Customer information is required"),
  body("customerInfo.firstName").trim().isLength({ min: 2 }).withMessage("First name is required"),
  body("customerInfo.lastName").trim().isLength({ min: 2 }).withMessage("Last name is required"),
  body("customerInfo.phone")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Valid phone number is required"),
  body("shippingAddress").isObject().withMessage("Shipping address is required"),
  body("shippingAddress.fullName").trim().isLength({ min: 2 }).withMessage("Full name is required in shipping address"),
  body("shippingAddress.phone")
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Valid phone number is required in shipping address"),
  body("shippingAddress.addressLine1").trim().isLength({ min: 5 }).withMessage("Address line 1 is required"),
  body("shippingAddress.city").trim().isLength({ min: 2 }).withMessage("City is required"),
  body("shippingAddress.state").trim().isLength({ min: 2 }).withMessage("State is required"),
  body("shippingAddress.pincode")
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage("Valid pincode is required"),
]

// Coupon validations
exports.validateCoupon = [
  body("code")
    .trim()
    .isLength({ min: 3, max: 20 })
    .isAlphanumeric()
    .withMessage("Coupon code must be 3-20 alphanumeric characters"),
  body("type").isIn(["percentage", "fixed"]).withMessage("Coupon type must be either percentage or fixed"),
  body("value").isFloat({ min: 0 }).withMessage("Coupon value must be a positive number"),
  body("validFrom").isISO8601().withMessage("Please provide a valid start date"),
  body("validUntil").isISO8601().withMessage("Please provide a valid end date"),
]

// MongoDB ObjectId validation
exports.validateObjectId = (field) => [param(field).isMongoId().withMessage(`Please provide a valid ${field}`)]

// Pagination validation
exports.validatePagination = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
]
