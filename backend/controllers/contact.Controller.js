const mongoose = require("mongoose")
const emailService = require("../services/email.Service")
const ErrorResponse = require("../utils/errorResponse")

// Contact submission schema
const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "in_progress", "resolved"],
      default: "new",
    },
    adminNotes: String,
    respondedAt: Date,
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  },
)

// Create Contact model
const Contact = mongoose.model("Contact", contactSchema)

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body

    // Create contact submission
    const contact = await Contact.create({
      name,
      email,
      phone,
      subject,
      message,
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    })

    // Send confirmation email to user
    try {
      const userMailOptions = {
        from: `"BZoot Support" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Thank you for contacting BZoot",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Thank you for contacting us, ${name}!</h2>
            <p>We have received your message and will get back to you within 24 hours.</p>
            
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h3>Your Message:</h3>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong> ${message}</p>
            </div>
            
            <p>If you have any urgent queries, please call us at +91 9876543210.</p>
            <p>Best regards,<br>The BZoot Team</p>
          </div>
        `,
      }

      await emailService.transporter.sendMail(userMailOptions)
    } catch (emailError) {
      console.error("User confirmation email error:", emailError)
    }

    // Send notification email to admin
    try {
      const adminMailOptions = {
        from: `"BZoot Website" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
        subject: `New Contact Form Submission - ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Contact Form Submission</h2>
            
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone || "Not provided"}</p>
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Message:</strong></p>
              <p style="background-color: white; padding: 15px; border-radius: 4px;">${message}</p>
            </div>
            
            <p><strong>Submission Details:</strong></p>
            <p>IP Address: ${req.ip}</p>
            <p>User Agent: ${req.get("User-Agent")}</p>
            <p>Submitted At: ${new Date().toLocaleString()}</p>
          </div>
        `,
      }

      await emailService.transporter.sendMail(adminMailOptions)
    } catch (emailError) {
      console.error("Admin notification email error:", emailError)
    }

    res.status(201).json({
      success: true,
      message: "Thank you for your message. We will get back to you soon!",
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        subject: contact.subject,
        submittedAt: contact.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get all contact submissions
// @route   GET /api/contact
// @access  Private/Admin
const getContactSubmissions = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1
    const limit = Number.parseInt(req.query.limit, 10) || 20
    const startIndex = (page - 1) * limit

    // Build query
    const query = {}

    if (req.query.status) {
      query.status = req.query.status
    }

    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } },
        { subject: { $regex: req.query.search, $options: "i" } },
      ]
    }

    if (req.query.dateFrom || req.query.dateTo) {
      query.createdAt = {}
      if (req.query.dateFrom) {
        query.createdAt.$gte = new Date(req.query.dateFrom)
      }
      if (req.query.dateTo) {
        query.createdAt.$lte = new Date(req.query.dateTo)
      }
    }

    const total = await Contact.countDocuments(query)

    const contacts = await Contact.find(query).sort({ createdAt: -1 }).limit(limit).skip(startIndex)

    const pagination = {}
    if (startIndex + limit < total) {
      pagination.next = { page: page + 1, limit }
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit }
    }

    // Get status counts for dashboard
    const statusCounts = await Contact.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])

    const statusSummary = {
      new: 0,
      in_progress: 0,
      resolved: 0,
    }

    statusCounts.forEach((item) => {
      statusSummary[item._id] = item.count
    })

    res.status(200).json({
      success: true,
      count: contacts.length,
      total,
      pagination,
      statusSummary,
      data: contacts,
    })
  } catch (error) {
    next(error)
  }
}

const contactController = {
  submitContactForm,
  getContactSubmissions,
  Contact,
}

module.exports = contactController
