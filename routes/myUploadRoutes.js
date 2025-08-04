const express = require("express");
const upload = require("../config/multerConfig");
const {
  createFolder,
  createFile,
  getFoldersAndFiles,
  getFolder,
  deleteFolderAndFile,
  editFolderAndFileName,
  // getFolderById,
  searchFoldersByName,
  uploadImage,
} = require("../controllers/myUploadController");
const { protect } = require("../middlewares/authMiddleware");
const {
  uploadBackgroundRemovalImage,
} = require("../middlewares/uploadBgremovalMiddileware");

const router = express.Router();

router.post("/createFolder", protect, createFolder);
router.post("/createFile", protect, createFile);
router.post("/uploadImage", protect, uploadBackgroundRemovalImage, uploadImage);
router.get("/getFoldersAndFiles", protect, getFoldersAndFiles);
router.get("/getFolder", protect, getFolder);
// router.get("/getFolder/:folderId", protect, getFolderById);
router.get("/searchFolderByName", protect, searchFoldersByName);
router.patch("/editFolderAndFileName/:id", protect, editFolderAndFileName);
router.delete("/deleteFolderAndFile/:id", protect, deleteFolderAndFile);

module.exports = router;
