const express = require("express");
const uploadFace = require("../config/uploadFaceConfig");
const { protect, isAdmin } = require("../middlewares/authMiddleware");
const {
  faceUpload,
  findFaceImagesByCategory,
  editFaceImageName,
  deleteUploadedFaceImage,
  findAllFaceImages,
} = require("../controllers/uploadFaceController");
const {
  uploadFaceBackgroundRemovalImage,
} = require("../middlewares/uploadBgremovalMiddileware");

const router = express.Router();

router.post(
  "/upload",
  protect,
  isAdmin,
  uploadFaceBackgroundRemovalImage,
  faceUpload
);
router.get("/findAllImages", protect, findAllFaceImages);
router.get(
  "/findImagesByCategory/:category",
  protect,
  findFaceImagesByCategory
);
router.delete(
  "/deleteUploadedImage/:id",
  protect,
  isAdmin,
  deleteUploadedFaceImage
);
router.patch("/editImageName/:id", protect, isAdmin, editFaceImageName);

module.exports = router;
