const twilio = require("twilio");
require("dotenv").config();

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const sendOTP = async (mobile, otp) => {
  console.log(
    "TWILIO_ACCOUNT_SID:",
    process.env.TWILIO_ACCOUNT_SID ? "exists" : "missing"
  );
  console.log(
    "TWILIO_AUTH_TOKEN:",
    process.env.TWILIO_AUTH_TOKEN ? "exists" : "missing"
  );
  console.log(
    "TWILIO_PHONE_NUMBER:",
    process.env.TWILIO_PHONE_NUMBER ? "exists" : "missing"
  );
  try {
    await client.messages.create({
      body: `Your OTP is ${otp}. It will expire in 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: mobile,
    });
    console.log(`✅ OTP sent to ${mobile}`);
  } catch (error) {
    console.error("❌ Twilio Error:", error.message);
    throw new Error("Failed to send OTP. Please try again.");
  }
};

module.exports = { sendOTP };
