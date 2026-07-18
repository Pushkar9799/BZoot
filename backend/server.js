const express = require("express")
const session = require("express-session")
const passport = require("passport")
const mongoose = require("mongoose")
const cors = require("cors")
const helmet = require("helmet")
const compression = require("compression")
const morgan = require("morgan")
const rateLimit = require("express-rate-limit")
const mongoSanitize = require("express-mongo-sanitize")
const hpp = require("hpp")
const cookieParser = require("cookie-parser")
const axios = require("axios")
require("dotenv").config()

// Import routes
const authRoutes = require("./routes/auth.Routes")
const userRoutes = require("./routes/user.Routes")
const productRoutes = require("./routes/product.Routes")
const orderRoutes = require("./routes/order.Routes")
const adminRoutes = require("./routes/admin.Routes")
const paymentRoutes = require("./routes/payment.Routes")
const categoryRoutes = require("./routes/category.Routes")
const contactRoutes = require("./routes/contact.Routes")
const homeRoutes = require("./routes/home.routes")

require("./config/passport")(passport)

// Import middleware
const errorHandler = require("./middleware/errorHandler.Middleware")
const { connectRedis } = require("./config/redis")
const { initializePassport } = require("./middleware/passport.Middleware")

const app = express()
app.set("trust proxy", 1) // needed for secure cookies behind proxy (Heroku, Vercel, Nginx etc.)
axios.defaults.withCredentials = true

// ✅ CORS (must be BEFORE session & passport)
app.use(
  cors({
    origin: [
      "https://bzoot.com",      // production domain
      "http://localhost:8080",  // local dev (React)
    ],
    credentials: true,
  })
)

// ✅ Session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production", // only HTTPS in production
      httpOnly: true,
      sameSite: "None", // important: capital N
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      domain: process.env.NODE_ENV === "production" ? ".bzoot.com" : undefined,
    },
  })
)

// ✅ Passport
app.use(passport.initialize())
app.use(passport.session())

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err))

// Connect to Redis
connectRedis()

// Security middleware
app.use(helmet())

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again later.",
})
app.use("/api/", limiter)

// Body parsing middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))
app.use(cookieParser())

// Initialize Passport middleware
app.use(initializePassport())

// Data sanitization
app.use(mongoSanitize())
app.use(hpp())

// Compression
app.use(compression())

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"))
}

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use("/api/products", productRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/payment", paymentRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/contact", contactRoutes)
app.use("/api/home", homeRoutes)

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() })
})

app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ status: "healthy", timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use(errorHandler)

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})

module.exports = app
