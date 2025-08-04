const mongoose = require("mongoose");

const uploadFaceSchema = new mongoose.Schema(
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
      enum: ["women", "child", "like"],
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UploadFace", uploadFaceSchema);
