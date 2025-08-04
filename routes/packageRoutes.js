const express = require("express");
const { createPackage, getPackages, getPackage, updatePackage, deletePackage } = require("../controllers/packageController");
const { protect, isAdmin } = require('../middlewares/authMiddleware');
const router = express.Router();

router.post("/createPackage", protect, isAdmin, createPackage);
router.get("/getPackages", protect, getPackages);
router.get("/getPackage/:id", protect, getPackage);
router.patch("/updatePackage/:id", protect, isAdmin, updatePackage);
router.delete("/deletePackage/:id", protect, isAdmin, deletePackage);

module.exports = router;