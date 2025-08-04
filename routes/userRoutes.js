const express = require("express");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/profile", protect, (req, res) => {
  res.json({ user: req.user });
});

router.get("/admin", protect, isAdmin, (req, res) => {
  res.json({ message: "Admin access granted" });
});

module.exports = router;
