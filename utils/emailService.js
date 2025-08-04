const nodemailer = require('nodemailer');
require("dotenv").config();

const sendOnEmailOTP = async (email, otp) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Verify Your Email - OTP Code",
            html: `<div style="max-width: 500px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background: #f9f9f9; font-family: Arial, sans-serif;">
                            <div style="text-align: center; padding-bottom: 20px;">
                                <h2 style="color: #333;">Email Verification</h2>
                                <p style="font-size: 16px; color: #555;">
                                    Use the OTP below to verify your email address.
                                </p>
                            </div>
                            <div style="text-align: center; background: #fff; padding: 15px; border-radius: 5px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
                                <p style="font-size: 18px; color: #222; margin-bottom: 10px;">
                                    Your OTP Code:
                                </p>
                                <p style="font-size: 24px; font-weight: bold; color: #d9534f; padding: 10px; background: #f8d7da; display: inline-block; border-radius: 5px;">
                                    ${otp}
                                </p>
                            </div>
                            <p style="text-align: center; font-size: 14px; color: #777; margin-top: 20px;">
                                This OTP will expire in <strong>10 minutes</strong>. 
                                Do not share this code with anyone.
                            </p>
                        </div>`
        };

        // Send email
        await transporter.sendMail(mailOptions);
    } catch (err) {
        console.log("Error sending OTP:", err);
        return {
            success: false,
            message: err
        };
    }
};

module.exports = { sendOnEmailOTP };