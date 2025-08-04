const mongoose = require("mongoose");

const uploadPoseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    thumbUrl: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["presentPose", "like"],
      required: true,
    },
    faceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UploadFace",
      required: true,
    },
    poseImage: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UploadPose", uploadPoseSchema);
