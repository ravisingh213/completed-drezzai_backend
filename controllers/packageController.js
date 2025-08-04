const Package = require("../models/Package");

const createPackage = async (req, res) => {
  try {
    const { name, price, discount, description, features } = req.body;

    const package = await Package.create({
      name,
      price,
      discount,
      description,
      features,
    });

    if (package) {
      res.status(201).json({
        success: true,
        message: "Package created successfully",
        data: {
          _id: package.id,
          name: package.name,
          price: package.price,
          discount: package.discount,
          description: package.description,
          features: package.features,
        },
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Invalid package data",
      });
    }
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

const getPackages = async (req, res) => {
  try {
    const packages = await Package.find({ isDeleted: false });

    res.status(200).json({
      status: true,
      message: "Packages retrieved successfully",
      data: packages,
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

const getPackage = async (req, res) => {
  try {
    const package = await Package.findById(req.params.id, { isDeleted: false });

    res.status(200).json({
      status: true,
      data: { package },
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

const updatePackage = async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      status: true,
      message: "Package updated successfully",
      data: { package },
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

const deletePackage = async (req, res) => {
  try {
    const package = await Package.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      {
        new: true,
      }
    );

    if (!package) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    res.status(204).json({
      status: true,
      message: "Package Deleted successfully",
      data: package,
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  createPackage,
  getPackages,
  getPackage,
  updatePackage,
  deletePackage,
};
