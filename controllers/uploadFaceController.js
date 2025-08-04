const UploadFace = require("../models/uploadFace");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");

// Create folder

const faceUpload = async (req, res) => {
  try {
    console.log("file", req.file);
    console.log("body", req.body);

    const inputBuffer = fs.readFileSync(`faceUploads/${req.file.filename}`);

    const thumbUrl = await sharp(inputBuffer)
      .resize(100, 100)
      .toFile(`faceUploads/thumbnails/${req.file.filename}`);

    console.log(thumbUrl);

    const file = new UploadFace({
      name: req.file.filename,
      userId: req.user.id,
      path: `/faceUploads/${req.file.filename}`,
      category: req.body.category,
      thumbUrl: `/faceUploads/thumbnails/${req.file.filename}`,
    });

    await file.save();

    res.status(200).json({
      status: true,
      message: "Image uploaded successfully!",
      data: file,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const findAllFaceImages = async (req, res) => {
  try {
    const images = await UploadFace.find({ isDeleted: false });

    res.status(200).json({
      success: true,
      message: "Images found successfully!",
      data: images,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const findFaceImagesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const images = await UploadFace.find({ category, isDeleted: false });

    res.status(200).json({
      success: true,
      message: "Images found successfully!",
      data: images,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// Delete uploaded image
const deleteUploadedFaceImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the image by id
    const image = await UploadFace.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }

    // Delete the file from the filesystem
    // const filePath = path.join(__dirname, "..", image.path);

    // console.log("filePath", filePath);

    // if (fs.existsSync(filePath)) {
    //   fs.unlinkSync(filePath);
    // }

    // Delete from database
    const deletedImage = await UploadFace.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      data: deletedImage,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// Edit image name
const editFaceImageName = async (req, res) => {
  try {
    const { id } = req.params;
    const { newName } = req.body;

    if (!newName) {
      return res.status(400).json({
        success: false,
        error: "New name is required",
      });
    }

    // Find the image by id
    const image = await UploadFace.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }

    // Update only the name field
    image.name = newName;
    await image.save();

    res.status(200).json({
      success: true,
      message: "image name updated successfully",
      data: image,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  faceUpload,
  findAllFaceImages,
  findFaceImagesByCategory,
  deleteUploadedFaceImage,
  editFaceImageName,
};
