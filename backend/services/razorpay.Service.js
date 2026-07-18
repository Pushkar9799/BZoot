const Razorpay = require("razorpay")
const crypto = require("crypto")

class RazorpayService {
  constructor() {
    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }

  // Create Razorpay order
  async createOrder(amount, currency = "INR", receipt) {
    try {
      const options = {
        amount: amount * 100, // Amount in paise
        currency,
        receipt,
        payment_capture: 1,
      }

      const order = await this.razorpay.orders.create(options)
      return {
        success: true,
        order,
      }
    } catch (error) {
      console.error("Razorpay Create Order Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Verify payment signature
  verifyPaymentSignature(orderId, paymentId, signature) {
    try {
      const body = orderId + "|" + paymentId
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex")

      return expectedSignature === signature
    } catch (error) {
      console.error("Razorpay Verify Signature Error:", error)
      return false
    }
  }

  // Get payment details
  async getPayment(paymentId) {
    try {
      const payment = await this.razorpay.payments.fetch(paymentId)
      return {
        success: true,
        payment,
      }
    } catch (error) {
      console.error("Razorpay Get Payment Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Create refund
  async createRefund(paymentId, amount, notes = {}) {
    try {
      const refundOptions = {
        amount: amount * 100, // Amount in paise
        notes,
      }

      const refund = await this.razorpay.payments.refund(paymentId, refundOptions)
      return {
        success: true,
        refund,
      }
    } catch (error) {
      console.error("Razorpay Create Refund Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Get refund details
  async getRefund(paymentId, refundId) {
    try {
      const refund = await this.razorpay.payments.fetchRefund(paymentId, refundId)
      return {
        success: true,
        refund,
      }
    } catch (error) {
      console.error("Razorpay Get Refund Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Get all refunds for a payment
  async getAllRefunds(paymentId) {
    try {
      const refunds = await this.razorpay.payments.fetchMultipleRefund(paymentId)
      return {
        success: true,
        refunds,
      }
    } catch (error) {
      console.error("Razorpay Get All Refunds Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

module.exports = new RazorpayService()
