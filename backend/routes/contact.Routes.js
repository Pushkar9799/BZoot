const express = require("express")
const { body } = require("express-validator")
const { handleValidationErrors } = require("../middleware/validation.Middleware")
const { submitContactForm, getContactSubmissions } = require("../controllers/contact.Controller")
const { protect, authorize } = require("../middleware/auth.Middleware")

const router = express.Router()

// Validation for contact form
const validateContactForm = [
  body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Name must be between 2 and 100 characters"),
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("phone")
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Please provide a valid phone number"),
  body("subject").trim().isLength({ min: 5, max: 200 }).withMessage("Subject must be between 5 and 200 characters"),
  body("message").trim().isLength({ min: 10, max: 1000 }).withMessage("Message must be between 10 and 1000 characters"),
]

// @route   POST /api/contact
// @desc    Submit contact form
// @access  Public
router.post("/", validateContactForm, handleValidationErrors, submitContactForm)

// @route   GET /api/contact
// @desc    Get all contact submissions (Admin only)
// @access  Private/Admin
router.get("/", protect, authorize("admin"), getContactSubmissions)

module.exports = router
