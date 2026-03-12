const nodemailer = require('nodemailer');
const OTP = require('../models/OTP');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTP = async (email, purpose) => {
  // Delete any existing OTPs for this email and purpose
  await OTP.deleteMany({ email, purpose });

  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

  await OTP.create({ email, otp, expiresAt, purpose });

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const subject =
    purpose === 'signup'
      ? 'Verify Your Finance Tracker Account'
      : 'Reset Your Finance Tracker Password';

  const html = `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: auto; background: #0f172a; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px; letter-spacing: -0.5px;">💰 Finance Tracker</h1>
      </div>
      <div style="padding: 32px; background: #1e293b;">
        <h2 style="color: #f1f5f9; margin-top: 0;">${purpose === 'signup' ? 'Verify your email' : 'Reset your password'}</h2>
        <p style="color: #94a3b8; line-height: 1.6;">Use the OTP below to ${purpose === 'signup' ? 'complete your registration' : 'reset your password'}. It expires in <strong style="color: #f1f5f9;">5 minutes</strong>.</p>
        <div style="background: #0f172a; border: 2px solid #6366f1; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
          <span style="font-size: 40px; font-weight: 800; letter-spacing: 8px; color: #818cf8; font-family: monospace;">${otp}</span>
        </div>
        <p style="color: #64748b; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Finance Tracker" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    html,
  });

  return otp;
};

const verifyOTP = async (email, otp, purpose) => {
  const record = await OTP.findOne({ email, purpose });
  if (!record) return { valid: false, message: 'OTP not found or expired' };
  if (record.expiresAt < new Date()) {
    await OTP.deleteOne({ _id: record._id });
    return { valid: false, message: 'OTP has expired' };
  }
  if (record.otp !== otp) return { valid: false, message: 'Invalid OTP' };

  await OTP.deleteOne({ _id: record._id });
  return { valid: true };
};

module.exports = { sendOTP, verifyOTP };
