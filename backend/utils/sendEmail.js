require("dotenv").config();
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (email, otp) => {
    try {
        const fromAddress = process.env.EMAIL_FROM || "onboarding@resend.dev";
        const { error } = await resend.emails.send({
            from: fromAddress,
            to: email,
            subject: "DevReview Verification OTP",
            html: `
                    <h2>Your OTP is ${otp}</h2>
                    <p>This OTP is valid for 5 minutes</p>
                `
        });
        if (error) {
            throw new Error(error.message || "Failed to send email");
        }
    } catch (error) {
        console.error("Failed to send email:", error.message);
        throw error;
    }
};

module.exports = sendEmail;