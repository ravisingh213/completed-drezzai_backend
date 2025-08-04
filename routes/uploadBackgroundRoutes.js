const express = require("express");
const uploadBackground = require("../config/uploadBackgroundConfig");
const { protect, isAdmin } = require("../middlewares/authMiddleware");
const {
  backgroundUpload,
  findBackgroundImagesByCategory,
  deleteUploadedBackgroundImage,
  editBackgroundImageName,
  findAllBackgroundImages,
} = require("../controllers/uploadBackgroundController");
const {
  uploadBackgroundbgRemovalImage,
} = require("../middlewares/uploadBgremovalMiddileware");

const router = express.Router();

router.post(
  "/upload",
  protect,
  isAdmin,
  uploadBackgroundbgRemovalImage,
  backgroundUpload
);
router.get("/findAllImages", protect, findAllBackgroundImages);
router.get(
  "/findImagesByCategory/:category",
  protect,
  findBackgroundImagesByCategory
);
router.delete(
  "/deleteUploadedImage/:id",
  protect,
  isAdmin,
  deleteUploadedBackgroundImage
);
router.patch("/editImageName/:id", protect, isAdmin, editBackgroundImageName);

module.exports = router;
