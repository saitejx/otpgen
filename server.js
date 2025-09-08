const express = require("express");
const nodemailer = require("nodemailer");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, "public")));

let otpStore = {}; // Temporary store for OTPs

// API: Send OTP
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.json({ ok: false, error: "Email is required" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = otp;

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: email,
            subject: "Your Secure Login OTP",
            html: `
                <div style="font-family: Poppins, sans-serif; text-align: center; padding: 20px; background-color: #f4f4f4;">
                    <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                        <h2 style="color: #333; font-size: 24px;">OTP Verification</h2>
                        <p style="font-size: 16px; color: #555;">Use the following code to complete your login:</p>
                        <h1 style="color: #3d6fe8; font-size: 48px; font-weight: 700; margin: 20px 0;">${otp}</h1>
                        <p style="font-size: 14px; color: #888;">This code is valid for 5 minutes.</p>
                    </div>
                    <p style="font-size: 12px; color: #aaa; margin-top: 20px;">If you didn't request this, you can safely ignore this email.</p>
                </div>
            `,
        });

        res.json({ ok: true, message: "OTP sent!" });
    } catch (err) {
        res.json({ ok: false, error: err.message });
    }
});

// API: Verify OTP
app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) return res.json({ ok: false, error: "Missing data" });

    if (otpStore[email] === otp) {
        delete otpStore[email];
        res.json({ ok: true, message: "OTP verified!" });
    } else {
        res.json({ ok: false, error: "Invalid OTP" });
    }
});

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));