const cloudinary = require("cloudinary").v2
const multer = require("multer")
const { CloudinaryStorage } = require("multer-storage-cloudinary")

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

class CloudinaryService {
  constructor() {
    this.cloudinary = cloudinary
  }

  // Configure multer storage for different upload types
  getStorage(folder, allowedFormats = ["jpg", "jpeg", "png", "webp"]) {
    return new CloudinaryStorage({
      cloudinary: this.cloudinary,
      params: {
        folder: `bzoot/${folder}`,
        allowed_formats: allowedFormats,
        transformation: [{ width: 1000, height: 1000, crop: "limit" }, { quality: "auto" }, { fetch_format: "auto" }],
      },
    })
  }

  // Upload single image
  getUploadMiddleware(folder, fieldName = "image") {
    const storage = this.getStorage(folder)
    return multer({
      storage,
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
      },
      fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
          cb(null, true)
        } else {
          cb(new Error("Only image files are allowed"), false)
        }
      },
    }).single(fieldName)
  }

  // Upload multiple images
  getMultipleUploadMiddleware(folder, fieldName = "images", maxCount = 10) {
    const storage = this.getStorage(folder)
    return multer({
      storage,
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit per file
      },
      fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
          cb(null, true)
        } else {
          cb(new Error("Only image files are allowed"), false)
        }
      },
    }).array(fieldName, maxCount)
  }

  // Delete image from Cloudinary
  async deleteImage(publicId) {
    try {
      const result = await this.cloudinary.uploader.destroy(publicId)
      return {
        success: result.result === "ok",
        result,
      }
    } catch (error) {
      console.error("Cloudinary Delete Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Delete multiple images
  async deleteMultipleImages(publicIds) {
    try {
      const result = await this.cloudinary.api.delete_resources(publicIds)
      return {
        success: true,
        result,
      }
    } catch (error) {
      console.error("Cloudinary Delete Multiple Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Get image details
  async getImageDetails(publicId) {
    try {
      const result = await this.cloudinary.api.resource(publicId)
      return {
        success: true,
        result,
      }
    } catch (error) {
      console.error("Cloudinary Get Image Details Error:", error)
      return {
        success: false,
        error: error.message,
      }
    }
  }

  // Generate optimized URL
  generateOptimizedUrl(publicId, options = {}) {
    const defaultOptions = {
      quality: "auto",
      fetch_format: "auto",
      ...options,
    }

    return this.cloudinary.url(publicId, defaultOptions)
  }
}

module.exports = new CloudinaryService()
