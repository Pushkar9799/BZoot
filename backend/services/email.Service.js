const nodemailer = require("nodemailer")

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  }

  // Send welcome email
  async sendWelcomeEmail(email, firstName) {
    try {
      const mailOptions = {
        from: `"BZoot" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Welcome to BZoot - Luxury Bags Collection",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome to BZoot, ${firstName}!</h2>
            <p>Thank you for joining our exclusive luxury bags collection.</p>
            <p>Explore our premium collection and enjoy shopping with us.</p>
            <div style="margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}" style="background-color: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Start Shopping</a>
            </div>
            <p>Best regards,<br>The BZoot Team</p>
          </div>
        `,
      }

      await this.transporter.sendMail(mailOptions)
      return { success: true }
    } catch (error) {
      console.error("Email Error:", error)
      return { success: false, error: error.message }
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`

      const mailOptions = {
        from: `"BZoot" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Password Reset Request - BZoot",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>You have requested to reset your password for your BZoot account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Reset Password</a>
            </div>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <p>Best regards,<br>The BZoot Team</p>
          </div>
        `,
      }

      await this.transporter.sendMail(mailOptions)
      return { success: true }
    } catch (error) {
      console.error("Email Error:", error)
      return { success: false, error: error.message }
    }
  }

  // Send order confirmation email
  async sendOrderConfirmationEmail(email, order) {
    try {
      const mailOptions = {
        from: `"BZoot" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Order Confirmation - ${order.orderNumber}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Order Confirmed!</h2>
            <p>Thank you for your order. Your order ${order.orderNumber} has been confirmed.</p>
            
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <h3>Order Details:</h3>
              <p><strong>Order Number:</strong> ${order.orderNumber}</p>
              <p><strong>Total Amount:</strong> ₹${order.totalPrice}</p>
              <p><strong>Payment Method:</strong> ${order.paymentInfo.method}</p>
            </div>

            <div style="margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/orders/${order._id}" style="background-color: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Track Order</a>
            </div>
            
            <p>We'll send you updates as your order progresses.</p>
            <p>Best regards,<br>The BZoot Team</p>
          </div>
        `,
      }

      await this.transporter.sendMail(mailOptions)
      return { success: true }
    } catch (error) {
      console.error("Email Error:", error)
      return { success: false, error: error.message }
    }
  }

  // Send order status update email
  async sendOrderStatusUpdateEmail(email, order, status) {
    try {
      let subject = ""
      let message = ""

      switch (status) {
        case "shipped":
          subject = `Your Order ${order.orderNumber} has been Shipped!`
          message = "Great news! Your order has been shipped and is on its way to you."
          break
        case "delivered":
          subject = `Your Order ${order.orderNumber} has been Delivered!`
          message = "Your order has been delivered successfully. Thank you for shopping with us!"
          break
        case "cancelled":
          subject = `Your Order ${order.orderNumber} has been Cancelled`
          message = "Your order has been cancelled. Refund will be processed within 5-7 business days."
          break
        default:
          subject = `Order ${order.orderNumber} Status Update`
          message = `Your order status has been updated to: ${status}`
      }

      const mailOptions = {
        from: `"BZoot" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: subject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Order Status Update</h2>
            <p>${message}</p>
            
            <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <p><strong>Order Number:</strong> ${order.orderNumber}</p>
              <p><strong>Status:</strong> ${status}</p>
            </div>

            <div style="margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/orders/${order._id}" style="background-color: #000; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">View Order</a>
            </div>
            
            <p>Best regards,<br>The BZoot Team</p>
          </div>
        `,
      }

      await this.transporter.sendMail(mailOptions)
      return { success: true }
    } catch (error) {
      console.error("Email Error:", error)
      return { success: false, error: error.message }
    }
  }
}

module.exports = new EmailService()
