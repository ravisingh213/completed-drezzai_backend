const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const {
  generatedDressedImage,
  findAllDressedImage,
  dressedEnhancementImage,
  deleteDressedImage,
} = require("../controllers/outfitGeneratedController");

const router = express.Router();

router.post("/generatedDressedImage", protect, generatedDressedImage);
router.post("/dressedEnhancementImage", protect, dressedEnhancementImage);
router.get("/findAllDressedImage", protect, findAllDressedImage);
router.delete("/deleteDressedImage/:id", protect, deleteDressedImage);

module.exports = router;
