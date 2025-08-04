const express = require("express");
const uploadPose = require("../config/uploadPoseConfig");
const { protect, isAdmin } = require("../middlewares/authMiddleware");
const {
  poseUpload,
  findPoseImagesByCategoryAndFaceId,
  deleteUploadedPoseImage,
  editPoseImageName,
  findAllPoseImages,
} = require("../controllers/uploadPoseController");
const {
  uploadPosebgRemovalImage,
} = require("../middlewares/uploadBgremovalMiddileware");

const router = express.Router();

router.post("/upload", protect, isAdmin, uploadPosebgRemovalImage, poseUpload);
router.get("/findAllImages", protect, findAllPoseImages);
router.get(
  "/findImagesByCategoryAndFaceId/:category/:faceId",
  protect,
  findPoseImagesByCategoryAndFaceId
);
router.delete(
  "/deleteUploadedImage/:id",
  protect,
  isAdmin,
  deleteUploadedPoseImage
);
router.patch("/editImageName/:id", protect, isAdmin, editPoseImageName);

module.exports = router;
