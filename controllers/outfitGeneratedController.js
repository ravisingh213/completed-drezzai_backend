const FolderAndFile = require("../models/uploadModal");
const UploadPose = require("../models/uploadPose");
const OutfitGenerated = require("../models/outfitGeneratedModal");
const axios = require("axios");
const sharp = require("sharp");
const fs = require("fs");
const { imageEhancement } = require("../utils/imageEnhancement");

// Create folder

const generatedDressedImage = async (req, res) => {
  try {
    const { outFitId, poseId } = req.body;

    const { Client } = await import("@gradio/client");

    const outfit = await FolderAndFile.findById(outFitId);

    console.log("outfit", outfit.content.replace(/^\/+/, ""));
    const pose = await UploadPose.findById(poseId);
    console.log("pose", pose);
    if (!outfit && !pose) {
      return res.status(404).json({
        success: false,
        message: "outfit and pose not found",
      });
    }

    const inputBufferOutfit = fs.readFileSync(
      outfit.content.replace(/^\/+/, "")
    );

    console.log("inputBufferOutfit", inputBufferOutfit);
    const inputBlobOutfit = new Blob([inputBufferOutfit], {
      type: "image/png",
    });

    const inputBufferPose = fs.readFileSync(pose.poseImage.replace(/^\/+/, ""));
    const inputBlobPose = new Blob([inputBufferPose], { type: "image/png" });

    console.log("inputBlobPose", inputBlobPose);

    const client = await Client.connect(
      "https://jzniw1ebfhgt5r-7860.proxy.runpod.net/"
    );
    const result = await client.predict("/tryon", {
      img: inputBlobPose,
      garm_img: inputBlobOutfit,
    });

    console.log(result.data);

    const generatedImageUrl = result.data[0].url;

    // Download the generated image
    const generatedImageResponse = await axios.get(generatedImageUrl, {
      responseType: "arraybuffer",
    });
    const generatedImageBuffer = Buffer.from(generatedImageResponse.data);

    const generatedImageFilename = `${Date.now() + result.data[0].orig_name}`;

    fs.writeFileSync(
      `dressedImg/${generatedImageFilename}`,
      generatedImageBuffer
    );

    const file = new OutfitGenerated({
      userId: req.user._id,
      outFitId: outFitId,
      poseId: poseId,
      dressedImage: `/dressedImg/${generatedImageFilename}`,
    });

    console.log("file", file);

    await file.save();

    res.status(200).json({
      success: true,
      message: "image Generated successfully",
      data: file,
    });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// const generatedDressedImage = async (req, res) => {
//   try {
//     const { outFitId, poseId } = req.body;
//     const { Client } = await import("@gradio/client");

//     const outfit = await FolderAndFile.findById(outFitId);
//     const pose = await UploadPose.findById(poseId);

//     if (!outfit || !pose) {
//       return res.status(404).json({
//         success: false,
//         message: "outfit and pose not found",
//       });
//     }

//     const outfitPath = outfit.content.replace(/^\/+/, "");
//     const posePath = pose.poseImage.replace(/^\/+/, "");

//     // Get resolution of pose image
//     const poseMetadata = await sharp(posePath).metadata();
//     const poseResolution = {
//       width: poseMetadata.width,
//       height: poseMetadata.height,
//     };

//     console.log("Pose resolution:", poseResolution);

//     // Resize outfit image to match pose image resolution
//     const resizedOutfitBuffer = await sharp(outfitPath)
//       .resize(poseResolution.width, poseResolution.height)
//       .toBuffer();

//     // Save the resized outfit image temporarily
//     const resizedOutfitPath = `temp_resized_outfit_${Date.now()}.png`;
//     fs.writeFileSync(resizedOutfitPath, resizedOutfitBuffer);

//     // Use the resized outfit image
//     const inputBlobOutfit = new Blob([resizedOutfitBuffer], {
//       type: "image/png",
//     });

//     const inputBufferPose = fs.readFileSync(posePath);
//     const inputBlobPose = new Blob([inputBufferPose], { type: "image/png" });

//     const client = await Client.connect(
//       "https://jzniw1ebfhgt5r-7860.proxy.runpod.net/"
//     );
//     const result = await client.predict("/tryon", {
//       img: inputBlobPose,
//       garm_img: inputBlobOutfit,
//     });

//     console.log(result.data);

//     // Clean up the temporary file
//     if (fs.existsSync(resizedOutfitPath)) {
//       fs.unlinkSync(resizedOutfitPath);
//     }

//     const generatedImageUrl = result.data[0].url;

//     // Download the generated image
//     const generatedImageResponse = await axios.get(generatedImageUrl, {
//       responseType: "arraybuffer",
//     });
//     const generatedImageBuffer = Buffer.from(generatedImageResponse.data);

//     const generatedImageFilename = `${Date.now() + result.data[0].orig_name}`;

//     fs.writeFileSync(
//       `dressedImg/${generatedImageFilename}`,
//       generatedImageBuffer
//     );

//     const file = new OutfitGenerated({
//       userId: req.user._id,
//       outFitId: outFitId,
//       poseId: poseId,
//       dressedImage: `/dressedImg/${generatedImageFilename}`,
//     });

//     await file.save();

//     res.status(200).json({
//       success: true,
//       message: "image Generated successfully",
//       data: file,
//       metadata: {
//         resolution: poseResolution,
//       },
//     });
//   } catch (error) {
//     console.log("error", error);
//     res.status(400).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

const findAllDressedImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const images = await OutfitGenerated.find({ userId, isDeleted: false })
      .populate("outFitId")
      .populate("poseId");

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

const dressedEnhancementImage = async (req, res) => {
  try {
    const { dressedImageId, size } = req.body;
    const { Client } = await import("@gradio/client");
    const dressedImage = await OutfitGenerated.findById(dressedImageId);
    if (!dressedImage) {
      return res.status(404).json({
        success: false,
        message: "Dressed image not found",
      });
    }
    const inputBuffer = fs.readFileSync(
      dressedImage.dressedImage.replace(/^\/+/, "")
    );

    const result = await imageEhancement(inputBuffer, size);
    const generatedImageUrl = result.data[0].url;
    console.log("generatedImageUrl", generatedImageUrl);
    // Download the generated image
    const generatedImageResponse = await axios.get(generatedImageUrl, {
      responseType: "arraybuffer",
    });
    const generatedImageBuffer = Buffer.from(generatedImageResponse.data);
    const generatedImageFilename = `${Date.now() + result.data[0].orig_name}`;
    fs.writeFileSync(
      `dressedImg/enhancementDressedImg/${generatedImageFilename}`,
      generatedImageBuffer
    );
    dressedImage.dressedEnhancementPath = `/dressedImg/enhancementDressedImg/${generatedImageFilename}`;
    await dressedImage.save();
    res.status(200).json({
      success: true,
      message: "Image enhanced successfully",
      data: dressedImage,
    });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteDressedImage = async (req, res) => {
  try {
    const dressedImageId = req.params?.id;
    console.log("dressedImageId", dressedImageId);
    const dressedImage = await OutfitGenerated.findById(dressedImageId);
    console.log("dressedImage", dressedImage);
    if (!dressedImage) {
      return res.status(404).json({
        success: false,
        message: "Dressed image not found",
      });
    }
    dressedImage.isDeleted = true;
    await dressedImage.save();
    res.status(200).json({
      success: true,
      message: "Dressed image deleted successfully",
      data: dressedImage,
    });
  } catch (error) {
    console.log("error", error);
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  generatedDressedImage,
  findAllDressedImage,
  dressedEnhancementImage,
  deleteDressedImage,
};
