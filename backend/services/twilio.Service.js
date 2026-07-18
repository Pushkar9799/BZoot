const twilio = require("twilio")

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

class TwilioService {
  // Send OTP via SMS
  async sendOTP(phone, otp) {
    try {
      const message = await client.messages.create({
        body: `Your BZoot verification code is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`,
      })

      return {
        success: true,
        messageId: message.sid,
      }
    } catch (error) {
      console.error("Twilio SMS Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Send order confirmation SMS
  async sendOrderConfirmation(phone, orderNumber) {
    try {
      const message = await client.messages.create({
        body: `Your BZoot order ${orderNumber} has been confirmed! Track your order in the app.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`,
      })

      return {
        success: true,
        messageId: message.sid,
      }
    } catch (error) {
      console.error("Twilio SMS Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Send order status update SMS
  async sendOrderStatusUpdate(phone, orderNumber, status) {
    try {
      let message = ""

      switch (status) {
        case "shipped":
          message = `Great news! Your BZoot order ${orderNumber} has been shipped and is on its way to you.`
          break
        case "delivered":
          message = `Your BZoot order ${orderNumber} has been delivered. Thank you for shopping with us!`
          break
        case "cancelled":
          message = `Your BZoot order ${orderNumber} has been cancelled. Refund will be processed within 5-7 business days.`
          break
        default:
          message = `Your BZoot order ${orderNumber} status has been updated to: ${status}`
      }

      const sms = await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`,
      })

      return {
        success: true,
        messageId: sms.sid,
      }
    } catch (error) {
      console.error("Twilio SMS Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

module.exports = new TwilioService()
