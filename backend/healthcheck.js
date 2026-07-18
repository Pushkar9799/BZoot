const http = require("http")

const options = {
  host: "localhost",
  port: process.env.PORT || 5000,
  path: "/health",
  timeout: 2000,
}

const request = http.request(options, (res) => {
  (`STATUS: ${res.statusCode}`)
  if (res.statusCode === 200) {
    process.exit(0)
  } else {
    process.exit(1)
  }
})

request.on("error", (err) => {
  ("ERROR:", err)
  process.exit(1)
})

request.end()
