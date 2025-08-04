const mongoose = require("mongoose");

const folderAndFileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: { type: String, enum: ["folder", "file"], required: true },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FolderAndFile",
      default: null,
    },
    content: { type: String, default: "" },
    thumbUrl: {
      type: String,
      default: "",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FolderAndFile", folderAndFileSchema);
