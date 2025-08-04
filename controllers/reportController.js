const User = require("../models/User");

const getUsers = async (req, res) => {
  try {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 20;
    const skip = (page - 1) * limit;

    const totalUsers = await User.countDocuments({ isDeleted: false });

    const users = await User.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    if (users) {
      return res.status(200).json({
        status: true,
        message: "Users fetched successfully",
        data: users,
        totalUsers: totalUsers,
        page,
        limit,
        totalPages: Math.ceil(totalUsers / limit),
      });
    } else {
      return res.status(404).json({
        status: false,
        message: "Users not found",
        data: null,
      });
    }
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = { getUsers };
