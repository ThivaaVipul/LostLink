const jwt = require("jsonwebtoken");

// For pages anyone can open: sets req.user when the login is valid, and carries on without it when it isn't.
const optionalAuth = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      // Expired or invalid: treat it as not logged in.
    }
  }

  next();
};

module.exports = optionalAuth;
