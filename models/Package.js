const mongoose = require("mongoose");

const PackageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      unique: true,
    },
    price: {
      type: String,
      required: [true, "Price is required"],
    },
    credits: {
      type: String,
      required: [true, "Discount is required"],
    },
    description: {
      type: String,
      trim: true,
    },
    features: {
      type: [String],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Packages", PackageSchema);
