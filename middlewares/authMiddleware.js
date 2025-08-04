const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware to check if user is authenticated
const protect = async (req, res, next) => {
  let token = req.header("Authorization");
  
  if (!token || !token.startsWith("Bearer ")) {
      return res.status(401).json({
          status: false,
          message: "Not authorized, no token"
      });
  }

  try {
    token = token.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({
          status: false,
          message: "User not found"
      });
    }
    next();
  } catch (err) {
    res.status(401).json({
        status: false,
        message: err.message
    });
  }
};

// Middleware to check if user is an admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: "Access denied, not an admin" });
  }
};

module.exports = { protect, isAdmin };
