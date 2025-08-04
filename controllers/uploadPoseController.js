const UploadPose = require("../models/uploadPose");
const UploadFace = require("../models/uploadFace");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");
const axios = require("axios");
const { imageEhancement } = require("../utils/imageEnhancement");

// Create folder

const poseUpload = async (req, res) => {
  try {
    console.log(req.file);

    const { Client } = await import("@gradio/client");

    const { category, faceId } = req.body;

    const faceUrl = await UploadFace.findById(faceId);

    console.log("faceUrl", faceUrl);

    const inputBufferFace = fs.readFileSync(faceUrl.path.replace(/^\/+/, ""));
    console.log("inputBufferFace", inputBufferFace);
    const inputBlobFace = new Blob([inputBufferFace], { type: "image/png" });
    console.log("inputBlobFace", inputBlobFace);

    const inputBufferPose = fs.readFileSync(`poseUploads/${req.file.filename}`);
    const inputBlobPose = new Blob([inputBufferPose], { type: "image/png" });

    const client = await Client.connect(
      "https://jzniw1ebfhgt5r-7864.proxy.runpod.net/"
    );
    const result = await client.predict("/predict", {
      sourceImage: inputBlobFace,
      destinationImage: inputBlobPose,
    });

    console.log("==============", result.data);

    const generatedImageUrl = result.data[0].url;

    // Download the generated image
    const generatedImageResponse = await axios.get(generatedImageUrl, {
      responseType: "arraybuffer",
    });
    const generatedImageBuffer = Buffer.from(generatedImageResponse.data);

    // const abc = await imageEhancement(generatedImageBuffer);

    // Save the generated image to your server
    const generatedImageFilename = `generated-${req.file.filename}`;
    fs.writeFileSync(
      `poseUploads/generated/${generatedImageFilename}`,
      generatedImageBuffer
    );

    const thumbUrl = await sharp(generatedImageBuffer)
      .resize(100, 100)
      .toFile(`poseUploads/thumbnails/${req.file.filename}`);

    console.log("thumburl", thumbUrl);

    const file = new UploadPose({
      name: req.file.filename,
      userId: req.user.id,
      path: `/poseUploads/${req.file.filename}`,
      category: category,
      faceId: faceId,
      thumbUrl: `/poseUploads/thumbnails/${req.file.filename}`,
      poseImage: `/poseUploads/generated/${generatedImageFilename}`,
    });

    console.log("file", file);

    await file.save();

    const faceDetails = await UploadFace.findById(faceId);

    res.status(200).send({
      status: true,
      message: "Image uploaded successfully!",
      data: {
        ...file.toObject(),
        faceUrl: faceDetails ? faceDetails.path : null,
        faceName: faceDetails ? faceDetails.name : null,
      },
    });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// const poseUpload = async (req, res) => {
//   try {
//     console.log(req.file);

//     const { Client } = await import("@gradio/client");
//     const { category, faceId } = req.body;

//     // Fetch face data from DB
//     const faceUrl = await UploadFace.findById(faceId);
//     if (!faceUrl) {
//       return res.status(404).json({ success: false, error: "Face not found" });
//     }

//     const inputBufferFace = fs.readFileSync(faceUrl.path.replace(/^\/+/, ""));
//     const inputBlobFace = new Blob([inputBufferFace], { type: "image/png" });

//     const inputBufferPose = fs.readFileSync(`poseUploads/${req.file.filename}`);
//     const inputBlobPose = new Blob([inputBufferPose], { type: "image/png" });

//     // Connect to external client API for face and pose enhancement
//     const client = await Client.connect(
//       "https://jzniw1ebfhgt5r-7863.proxy.runpod.net/"
//     );
//     const result = await client.predict("/predict", {
//       source_file: inputBlobFace,
//       target_file: inputBlobPose,
//       doFaceEnhancer: true,
//     });

//     console.log("==============", result.data);

//     // Resize the pose image to generate a thumbnail (asynchronously)
//     const thumbUrl = await sharp(inputBufferPose)
//       .resize(100, 100)
//       .toFile(`poseUploads/thumbnails/${req.file.filename}`);

//     console.log("thumburl", thumbUrl);

//     // Prepare file object for saving
//     const file = new UploadPose({
//       name: req.file.filename,
//       userId: req.user.id,
//       path: `/poseUploads/${req.file.filename}`,
//       category: category,
//       faceId: faceId,
//       thumbUrl: `/poseUploads/thumbnails/${req.file.filename}`,
//       poseImage: "www.shddujsj.com",
//     });

//     console.log("file", file);

//     // Use Promise.all to handle multiple async tasks concurrently
//     const [fileResp] = await Promise.all([file.save(), result]);

//     // Send success response
//     return res.status(200).send({
//       status: true,
//       message: "Image uploaded successfully!",
//       data: fileResp, // send the saved file response, not just the object
//     });
//   } catch (error) {
//     console.log("error", error);
//     res.status(400).json({
//       success: false,
//       error: error.message,
//     });
//   }
// };

const findAllPoseImages = async (req, res) => {
  try {
    const images = await UploadPose.aggregate([
      {
        $match: {
          isDeleted: false,
        },
      },
      {
        $lookup: {
          from: "uploadfaces", // Collection name (usually lowercase plural of model name)
          localField: "faceId",
          foreignField: "_id",
          as: "faceDetails",
        },
      },
      {
        $unwind: {
          path: "$faceDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          userId: 1,
          path: 1,
          category: 1,
          faceId: 1,
          thumbUrl: 1,
          isDeleted: 1,
          poseImage: 1,
          createdAt: 1,
          updatedAt: 1,
          faceUrl: "$faceDetails.path",
          faceName: "$faceDetails.name",
        },
      },
    ]);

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

const findPoseImagesByCategoryAndFaceId = async (req, res) => {
  try {
    const { category, faceId } = req.params;

    const images = await UploadPose.find({
      category,
      faceId,
      isDeleted: false,
    });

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
const deleteUploadedPoseImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the image by id
    const image = await UploadPose.findById(id);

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
    const deletedImage = await UploadPose.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    const faceDetails = await UploadFace.findById(image.faceId);

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      data: {
        ...deletedImage.toObject(),
        faceUrl: faceDetails ? faceDetails.path : null,
        faceName: faceDetails ? faceDetails.name : null,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

// Edit image name
const editPoseImageName = async (req, res) => {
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
    const image = await UploadPose.findById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }

    const faceDetails = await UploadFace.findById(image.faceId);

    // Update only the name field
    image.name = newName;
    await image.save();

    res.status(200).json({
      success: true,
      message: "image name updated successfully",
      data: {
        ...image.toObject(),
        faceUrl: faceDetails ? faceDetails.path : null,
        faceName: faceDetails ? faceDetails.name : null,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  poseUpload,
  findAllPoseImages,
  findPoseImagesByCategoryAndFaceId,
  deleteUploadedPoseImage,
  editPoseImageName,
};
