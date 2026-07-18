const crypto = require("crypto")
const User = require("../models/User.Model")
const ErrorResponse = require("../utils/errorResponse")
const twilioService = require("../services/twilio.Service")
const emailService = require("../services/email.Service")
const { getRedisClient } = require("../config/redis")

// Create session and set cookie
const createSession = async (user, statusCode, res) => {
  const sessionId = crypto.randomBytes(32).toString("hex")

  const sessionData = {
    userId: user._id,
    phone: user.phone,
    role: user.role,
    createdAt: new Date(),
  }

  // Store session in Redis (expires in 30 days)
  const redisClient = getRedisClient()
  if (redisClient) {
    await redisClient.setEx(`session:${sessionId}`, 30 * 24 * 60 * 60, JSON.stringify(sessionData))
  }

  const options = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: true,
    sameSite: "none",
    domain: ".bzoot.com", // Let browser set domain
  }

  res
    .status(statusCode)
    .cookie("sessionId", sessionId, options)
    .json({
      success: true,
      sessionId: sessionId,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        isPhoneVerified: user.isPhoneVerified,
        googleId: user.googleId ? true : false,
      },
    })
}

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// @desc    Login/Register with OTP
// @route   POST /api/auth/login/otp
// @access  Public
exports.loginWithOTP = async (req, res, next) => {
  try {
    const { phone } = req.body

    // Validate phone input
    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number",
      })
    }

    // Check if user exists
    let user = await User.findOne({ phone })

    // If not, create user with only phone
    if (!user) {
      user = await User.create({ phone })
    }

    // Check if the account is locked
    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        message: "Account is temporarily locked due to multiple failed login attempts",
      })
    }

    // Generate OTP and expiry
    const otp = generateOTP()
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    console.log("Generated OTP:", otp)

    // Save OTP to user document
    user.phoneVerificationOTP = otp
    user.phoneVerificationExpires = otpExpires
    await user.save()

    // Send OTP via SMS (e.g., Twilio)
    const smsResult = await twilioService.sendOTP(phone, otp)

    if (!smsResult.success) {
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP",
      })
    }

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      data: {
        phone,
        isNewUser: !user.createdAt || user.createdAt.getTime() === user.updatedAt.getTime(),
        expiresIn: 10, // minutes
      },
    })
  } catch (error) {
    next(error)
  }
}


// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOTP = async (req, res, next) => {
  try {
    const { phone, otp } = req.body

    // Find user with valid OTP
    const user = await User.findOne({
      phone,
      phoneVerificationOTP: otp,
      phoneVerificationExpires: { $gt: Date.now() },
    })

    if (!user) {
      // Increment login attempts for security
      const userForAttempt = await User.findOne({ phone })
      if (userForAttempt) {
        await userForAttempt.incLoginAttempts()
      }

      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      })
    }

    // Clear OTP fields and mark phone as verified
    user.phoneVerificationOTP = undefined
    user.phoneVerificationExpires = undefined
    user.isPhoneVerified = true
    user.lastLogin = new Date()

    // Reset login attempts on successful login
    // if (user.loginAttempts > 0) {
    //   await user.resetLoginAttempts()
    // }

    await user.save()

    createSession(user, 200, res)
  } catch (error) {
    next(error)
  }
}

// @desc    Handle Google OAuth callback
// @route   GET /api/auth/google/callback
// @access  Public
exports.handleGoogleCallback = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.redirect(`${process.env.FRONTEND_URL}?oauth=failed`)
    }

    // Create session for Google user
    const sessionId = crypto.randomBytes(32).toString("hex")

    const sessionData = {
      userId: req.user._id,
      phone: req.user.phone,
      role: req.user.role,
      createdAt: new Date(),
    }

    // Store session in Redis
    const redisClient = getRedisClient()
    if (redisClient) {
      await redisClient.setEx(`session:${sessionId}`, 30 * 24 * 60 * 60, JSON.stringify(sessionData))
    }

    // Set cookie and redirect to frontend
    const options = {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      domain: process.env.NODE_ENV === "production" ? undefined : undefined,
    }

    res.cookie("sessionId", sessionId, options)

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}?oauth=success&sessionId=${sessionId}`)
  } catch (error) {
    console.error("Google callback error:", error)
    res.redirect(`${process.env.FRONTEND_URL}?oauth=error`)
  }
}

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    // Remove session from Redis
    const redisClient = getRedisClient()
    if (redisClient && req.sessionId) {
      await redisClient.del(`session:${req.sessionId}`)
    }

    res.cookie("sessionId", "none", {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    })

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)

    if(user){
      res.status(200).json({
      success: true,
      data: user,
    })
    }else{
      res.status(200).json({
        success: false,
        message: "User not found",
      })
    }
  } catch (error) {
    next(error)
  }
}
