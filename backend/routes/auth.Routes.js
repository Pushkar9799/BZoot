const express = require("express")
const passport = require("passport");
const { protect } = require("../middleware/auth.Middleware")
const { googleAuth, googleCallback } = require("../middleware/passport.Middleware")
const { validateOTPLogin, validateOTPVerification, handleValidationErrors } = require("../middleware/validation.Middleware")
const { loginWithOTP, verifyOTP, handleGoogleCallback, logout, getMe } = require("../controllers/auth.Controller")

const router = express.Router()

// @route   POST /api/auth/login/otp
// @desc    Login/Register with OTP
// @access  Public
router.post("/login/otp", validateOTPLogin, handleValidationErrors, loginWithOTP)

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP
// @access  Public
router.post("/verify-otp", validateOTPVerification, handleValidationErrors, verifyOTP)

// @route   GET /api/auth/google
// @desc    Google OAuth
// @access  Public
router.get("/google", googleAuth)

// @route   GET /api/auth/google/callback
// @desc    Google OAuth callback
// @access  Public
router.get("/google/callback", googleCallback, handleGoogleCallback)

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post("/logout", protect, logout)

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", protect, getMe)

module.exports = router
