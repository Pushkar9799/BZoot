const express = require("express")
const { protect } = require("../middleware/auth.Middleware")
const {
  validateUpdateProfile,
  validateAddress,
  validateObjectId,
  handleValidationErrors,
} = require("../middleware/validation.Middleware")
const {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  getAddresses,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
 deleteCartItem,
  applyCoupon,
  removeCoupon,
  getOrders,
  addToWishlist,
  removeFromWishlist,
  getWishlist,
} = require("../controllers/user.Controller")

const router = express.Router()

// All routes are protected
router.use(protect)

// Profile routes
router.route("/profile").get(getProfile).put(validateUpdateProfile, handleValidationErrors, updateProfile)

// Address routes
router.route("/addresses").get(getAddresses).post(addAddress)

router
  .route("/addresses/:id",getAddresses)
  .put(validateObjectId("id"), handleValidationErrors, validateAddress, handleValidationErrors, updateAddress)
  .delete(validateObjectId("id"), handleValidationErrors, deleteAddress)

// Cart routes
router.route("/cart").get(getCart).post(addToCart).delete(deleteCartItem)

router
  .route("/cart/:productId")
  .put(updateCartItem)
  .delete(validateObjectId("productId"), handleValidationErrors, removeFromCart)

// Coupon routes
router.post("/coupon", applyCoupon)
router.delete("/coupon", removeCoupon)

// Order routes
router.get("/orders", getOrders)

// Wishlist routes
router.route("/wishlist").get(getWishlist).post(addToWishlist)

router.delete("/wishlist/:productId", validateObjectId("productId"), handleValidationErrors, removeFromWishlist)

module.exports = router
