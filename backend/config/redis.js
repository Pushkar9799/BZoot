const redis = require("redis")

let redisClient

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: "redis://default:LYjjgeHX2yauD3AqZar21KrPw25xU9h4@redis-18305.crce179.ap-south-1-1.ec2.redns.redis-cloud.com:18305" || "redis://localhost:6379",
    })

    redisClient.on("error", (err) => {
      console.error("❌ Redis Client Error:", err)
    })

    redisClient.on("connect", () => {
      console.log("✅ Redis connected")
    })

    await redisClient.connect()
    console.log("🔥 Redis ready to use")
  } catch (error) {
    console.error("Redis connection error:", error)
  }
}

const getRedisClient = () => {
  return redisClient
}

module.exports = {
  connectRedis,
  getRedisClient,
}
