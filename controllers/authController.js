const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const validator = require("validator");
const { sendOTP } = require("../utils/twilioService");
const { sendOnEmailOTP } = require("../utils/emailService");
const { isAdmin } = require("../middlewares/authMiddleware");

// User Registration
const registerUser = async (req, res) => {
  try {
    console.log("req.body", req.body);
    console.log("req.file", req.file);

    const { fullName, businessName, profession, usagePlan, goals } = req.body;
    const mobile = req.session.mobile || req.body.mobile;
    const email = req.session.email || req.body.email;

    const existingUser = await User.findOne({
      $or: [{ mobile: req.session.mobile }, { email: req.session.email }],
    });

    if (existingUser) {
      return res.status(409).json({
        status: false,
        message: "User already registered",
        data: {
          _id: existingUser.id,
          fullName: existingUser.fullName,
          mobile: existingUser.mobile,
          email: existingUser.email,
          businessName: existingUser.businessName,
          profession: existingUser.profession,
          isAdmin: existingUser.isAdmin,
          usagePlan: existingUser.usagePlan,
          goals: existingUser.goals,
          profileImage: existingUser.profileImage,
          token: generateToken(existingUser),
        },
      });
    }

    const user = await User.create({
      fullName,
      mobile,
      email,
      businessName,
      profession,
      usagePlan,
      goals,
      profileImage: req.file ? `/profileImageUpload/${req.file.filename}` : "",
    });

    if (user) {
      req.session.mobile = null;
      req.session.email = null;

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          _id: user.id,
          fullName: user.fullName,
          mobile: user.mobile,
          email: user.email,
          businessName: user.businessName,
          profession: user.profession,
          isAdmin: user.isAdmin,
          usagePlan: user.usagePlan,
          goals: user.goals,
          profileImage: user.profileImage,
          token: generateToken(user),
        },
      });
    } else {
      return res.status(400).json({
        status: false,
        message: "Invalid user data",
      });
    }
  } catch (err) {
    console.log("error", err);

    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

// User Login
const loginUser = async (req, res) => {
  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const bodyData = req.body;
    if (bodyData.hasOwnProperty("mobile")) {
      const mobile = bodyData.mobile;

      if (!mobile) {
        return res.status(400).json({
          status: false,
          message: "Mobile number is required",
        });
      }

      req.session.mobile = mobile;
      // sent OTP
      // await sendOTP(mobile, otp);
    } else {
      const email = bodyData.email;

      if (!email) {
        return res.status(400).json({
          status: false,
          message: "Email is required",
        });
      }

      if (!validator.isEmail(email)) {
        return res.status(400).json({
          status: false,
          message: "Invalid email format",
        });
      }

      req.session.email = email;
      // sent OTP
      await sendOnEmailOTP(email, otp);
    }

    req.session.otp = otp;
    req.session.otpExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes

    console.log(req.session.otp, req.session.otpExpires);

    res.status(200).json({
      status: true,
      message: "OTP sent successfully",
    });
  } catch (err) {
    res.status(500).json({
      status: false,
      message: err.message,
    });
  }
};

//verify OTP
const verifyOTP = async (req, res) => {
  try {
    const { otp } = req.body;

    console.log(req.session.otp, otp);

    if (!req.session.otp || Date.now() > req.session.otpExpires) {
      return res.status(400).json({
        status: false,
        message: "OTP expired or not found",
      });
    }

    if (req.session.otp !== otp) {
      return res.status(400).json({
        status: false,
        message: "Invalid OTP",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ mobile: req.session.mobile }, { email: req.session.email }],
      isDeleted: false,
    });
    let userData = null;
    if (existingUser) {
      userData = {
        _id: existingUser.id,
        fullName: existingUser.fullName,
        mobile: existingUser.mobile,
        email: existingUser.email,
        businessName: existingUser.businessName,
        isAdmin: existingUser.isAdmin,
        profession: existingUser.profession,
        usagePlan: existingUser.usagePlan,
        goals: existingUser.goals,
        profileImage: existingUser.profileImage,
        token: generateToken(existingUser),
      };
    }

    req.session.otp = null;
    req.session.otpExpires = null;

    console.log("test");
    res.status(200).json({
      status: true,
      message: "OTP verified successfully",
      data: userData,
    });
  } catch (err) {
    res.status(500).json({
      status: false,
      message: err.message,
      data: null,
    });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.find({ _id: req.params.id, isDeleted: false });

    res.status(200).json({
      status: true,
      message: "User fetch successfully",
      data: user,
    });
  } catch (err) {
    res.status(404).json({
      status: false,
      message: err.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      status: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (err) {
    res.status(404).json({
      status: false,
      message: err.message,
    });
  }
};

// Delete User
const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    res.status(201).json({
      status: true,
      data: deletedUser,
      message: "User has been deleted",
    });
  } catch (err) {
    res.status(404).json({
      status: false,
      message: err.message,
    });
  }
};

const searchByMobileNumber = async (req, res) => {
  try {
    const mobile = req.body.mobile;

    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 20;
    const skip = (page - 1) * limit;

    const cleanedMobileQuery = mobile.replace(/\D/g, "");

    const totalUsers = await User.countDocuments({
      mobile: { $regex: cleanedMobileQuery + "$" },
      isDeleted: false,
    });

    // Find users where the mobile number ends with the cleaned query
    // This will match both "+916306868530" and "6306868530" when searching for "6306868530"
    const users = await User.find({
      mobile: { $regex: cleanedMobileQuery + "$" },
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      status: true,
      message: "User found",
      data: users,
      totalUsers: totalUsers,
      page,
      limit,
      totalPages: Math.ceil(totalUsers / limit),
    });
  } catch (err) {
    res.status(404).json({
      status: false,
      message: err.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOTP,
  getUser,
  updateUser,
  deleteUser,
  searchByMobileNumber,
};
