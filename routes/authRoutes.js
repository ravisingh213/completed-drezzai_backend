const express = require("express");
const upload = require("../config/multerConfig");
const {
  registerUser,
  loginUser,
  verifyOTP,
  getUser,
  updateUser,
  deleteUser,
  searchByMobileNumber,
} = require("../controllers/authController");
const { protect, isAdmin } = require("../middlewares/authMiddleware");

const router = express.Router();
// router
router.post("/register", upload.single("profileImage"), registerUser);
router.post("/login", loginUser);
router.post("/verifyOTP", verifyOTP);
router.get("/getUser/:id", getUser);
router.patch("/updateUser/:id", updateUser);
router.delete("/deleteUser/:id", protect, isAdmin, deleteUser);
router.post("/searchUser", protect, isAdmin, searchByMobileNumber);

module.exports = router;
