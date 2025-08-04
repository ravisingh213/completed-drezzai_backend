const UploadBackground = require("../models/uploadBackground");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");

// Create folder

const backgroundUpload = async (req, res) => {
  try {
    console.log(req.file);

    const inputBuffer = fs.readFileSync(
      `backgroundUploads/${req.file.filename}`
    );

    const thumbUrl = await sharp(inputBuffer)
      .resize(100, 100)
      .toFile(`backgroundUploads/thumbnails/${req.file.filename}`);

    console.log(thumbUrl);

    const file = new UploadBackground({
      name: req.file.filename,
      userId: req.user.id,
      path: `/backgroundUploads/${req.file.filename}`,
      category: req.body.category,
      thumbUrl: `/backgroundUploads/thumbnails/${req.file.filename}`,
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

const findAllBackgroundImages = async (req, res) => {
  try {
    const images = await UploadBackground.find({ isDeleted: false });

    res.status(200).json({
      success: true,
      message: "Images fetched successfully",
      data: images,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const findBackgroundImagesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const images = await UploadBackground.find({ category, isDeleted: false });

    res.status(200).json({
      success: true,
      message: "Images fetched successfully",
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
const deleteUploadedBackgroundImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the image by id
    const image = await UploadBackground.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }

    // Delete the file from the filesystem
    // const filePath = path.join(__dirname, "..", image.path);
    // if (fs.existsSync(filePath)) {
    //   fs.unlinkSync(filePath);
    // }

    // Delete from database
    const deletedImage = await UploadBackground.findByIdAndUpdate(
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
const editBackgroundImageName = async (req, res) => {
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
    const image = await UploadBackground.findById(id);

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
  backgroundUpload,
  findAllBackgroundImages,
  findBackgroundImagesByCategory,
  deleteUploadedBackgroundImage,
  editBackgroundImageName,
};
