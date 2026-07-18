const passport = require("passport")

// Initialize passport middleware
exports.initializePassport = () => {
  // Configure passport strategies
  require("../config/passport")(passport)
  return passport.initialize()
}

// Google OAuth middleware
exports.googleAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
  session: false,
})

// Google OAuth callback middleware
exports.googleCallback = (req, res, next) => {
  passport.authenticate(
    "google",
    {
      session: false,
      failureRedirect: `${process.env.FRONTEND_URL}?oauth=failed`,
    },
    (err, user, info) => {
      if (err) {
        console.error("Google OAuth Error:", err)
        return res.redirect(`${process.env.FRONTEND_URL}?oauth=error`)
      }

      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL}?oauth=failed`)
      }

      // Attach user to request for controller to handle
      req.user = user
      next()
    },
  )(req, res, next)
}
