const User = require("../models/User.Model")
const { getRedisClient } = require("../config/redis")

// Simple session-based authentication
exports.protect = async (req, res, next) => {
  try {
    const sessionId = req.headers["x-session-id"] || req.cookies.sessionId

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to access this route",
        sessionId: sessionId
      })
    }

    // Get session from Redis
    const redisClient = getRedisClient()
    if (!redisClient) {
      return res.status(500).json({
        success: false,
        message: "Session service unavailable",
      })
    }

    const sessionData = await redisClient.get(`session:${sessionId}`)
    if (!sessionData) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      })
    }

    const session = JSON.parse(sessionData)

    // Get user from database
    const user = await User.findById(session.userId)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "No user found with this session",
      })
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account is deactivated",
      })
    }

    if (user.isLocked) {
      return res.status(401).json({
        success: false,
        message: "Account is temporarily locked due to multiple failed login attempts",
      })
    }

    req.user = user
    req.sessionId = sessionId
    next()
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error in authentication",
    })
  }
}

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role ${req.user.role} is not authorized to access this route`,
      })
    }
    next()
  }
}

// Optional authentication - doesn't fail if no session
exports.optionalAuth = async (req, res, next) => {
  try {
    const sessionId = req.headers["x-session-id"] || req.cookies.sessionId

    if (sessionId) {
      const redisClient = getRedisClient()
      if (redisClient) {
        const sessionData = await redisClient.get(`session:${sessionId}`)
        if (sessionData) {
          const session = JSON.parse(sessionData)
          const user = await User.findById(session.userId)
          if (user && user.isActive && !user.isLocked) {
            req.user = user
            req.sessionId = sessionId
          }
        }
      }
    }

    next()
  } catch (error) {
    next()
  }
}
