const axios = require("axios");
const fs = require("fs");
const path = require("path");

const uploadBackgroundRemovalImage = async (req, res, next) => {
  console.log("req.body", req.body);

  try {
    const imageUrl = req.body.file;
    // const folderId = req.body.folderId;

    // Download the image data
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    console.log("response", response.data);

    // Create a temporary file path in the uploads directory (which already exists)
    const filePath = path.join("uploads", `file-${Date.now()}.jpg`);

    // Save the downloaded image to a temporary file
    fs.writeFileSync(filePath, response.data);

    // Modify the request to include the file information
    req.file = {
      fieldname: "file",
      originalname: "image.jpg",
      encoding: "7bit",
      mimetype: "image/jpeg",
      destination: "uploads/",
      filename: path.basename(filePath),
      path: filePath,
      size: response.data.length,
    };

    // Keep the original body data (especially folderId)
    // req.body.folderId = folderId;

    next();
  } catch (err) {
    console.log("err", err);
    res.status(401).json({
      status: false,
      message: err.message,
    });
  }
};

const uploadFaceBackgroundRemovalImage = async (req, res, next) => {
  console.log("req.body", req.body);

  try {
    const imageUrl = req.body.file;
    // const folderId = req.body.folderId;

    // Download the image data
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    console.log("response", response.data);

    // Create a temporary file path in the uploads directory (which already exists)
    const filePath = path.join("faceUploads", `file-${Date.now()}.jpg`);

    // Save the downloaded image to a temporary file
    fs.writeFileSync(filePath, response.data);

    // Modify the request to include the file information
    req.file = {
      fieldname: "file",
      originalname: "image.jpg",
      encoding: "7bit",
      mimetype: "image/jpeg",
      destination: "faceUploads/",
      filename: path.basename(filePath),
      path: filePath,
      size: response.data.length,
    };

    // Keep the original body data (especially folderId)
    // req.body.folderId = folderId;

    next();
  } catch (err) {
    console.log("err", err);
    res.status(401).json({
      status: false,
      message: err.message,
    });
  }
};

const uploadBackgroundbgRemovalImage = async (req, res, next) => {
  console.log("req.body", req.body);

  try {
    const imageUrl = req.body.file;
    // const folderId = req.body.folderId;

    // Download the image data
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    console.log("response", response.data);

    // Create a temporary file path in the uploads directory (which already exists)
    const filePath = path.join("backgroundUploads", `file-${Date.now()}.jpg`);

    // Save the downloaded image to a temporary file
    fs.writeFileSync(filePath, response.data);

    // Modify the request to include the file information
    req.file = {
      fieldname: "file",
      originalname: "image.jpg",
      encoding: "7bit",
      mimetype: "image/jpeg",
      destination: "backgroundUploads/",
      filename: path.basename(filePath),
      path: filePath,
      size: response.data.length,
    };

    // Keep the original body data (especially folderId)
    // req.body.folderId = folderId;

    next();
  } catch (err) {
    console.log("err", err);
    res.status(401).json({
      status: false,
      message: err.message,
    });
  }
};

const uploadPosebgRemovalImage = async (req, res, next) => {
  console.log("req.body", req.body);

  try {
    const imageUrl = req.body.file;
    // const folderId = req.body.folderId;

    // Download the image data
    const response = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    console.log("response", response.data);

    // Create a temporary file path in the uploads directory (which already exists)
    const filePath = path.join("poseUploads", `file-${Date.now()}.jpg`);

    // Save the downloaded image to a temporary file
    fs.writeFileSync(filePath, response.data);

    // Modify the request to include the file information
    req.file = {
      fieldname: "file",
      originalname: "image.jpg",
      encoding: "7bit",
      mimetype: "image/jpeg",
      destination: "poseUploads/",
      filename: path.basename(filePath),
      path: filePath,
      size: response.data.length,
    };

    // Keep the original body data (especially folderId)
    // req.body.folderId = folderId;

    next();
  } catch (err) {
    console.log("err", err);
    res.status(401).json({
      status: false,
      message: err.message,
    });
  }
};

module.exports = {
  uploadBackgroundRemovalImage,
  uploadFaceBackgroundRemovalImage,
  uploadBackgroundbgRemovalImage,
  uploadPosebgRemovalImage,
};
