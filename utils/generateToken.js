const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      fullName: user.fullName,
      mobile: user.mobile,
      email: user.email,
      businessName: user.businessName,
      profession: user.profession,
      usagePlan: user.usagePlan,
      goals: user.goals,
      isAdmin: user.isAdmin,
      profileImage: user.profileImage,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

module.exports = generateToken;
