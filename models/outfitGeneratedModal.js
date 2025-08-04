const mongoose = require("mongoose");

const outfitGeneratedSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    outFitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FolderAndFile",
      required: true,
    },
    poseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UploadPose",
      required: true,
    },
    dressedImage: {
      type: String,
      required: true,
    },
    dressedEnhancementPath: {
      type: String,
      required: true,
      default: "",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("outfitGenerated", outfitGeneratedSchema);
