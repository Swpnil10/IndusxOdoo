import nodemailer from 'nodemailer';
import { env } from '../../config/env';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: false, // true for 465, false for other ports
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  } : undefined,
});

export async function sendOtpEmail(userId: string, code: string) {
  // In a real app, we'd fetch the user's email here.
  // For this project, we'll log it and simulate sending.
  
  console.log(`[EmailService] Sending OTP ${code} to user ${userId}`);

  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_EMAIL === 'true') {
    try {
      await transporter.sendMail({
        from: '"IndusxOdoo" <noreply@indusxodoo.com>',
        to: userId, // Assuming userId is email for simplicity in this hackathon, or fetch it
        subject: "Your Verification Code",
        text: `Your OTP is: ${code}. It expires in 10 minutes.`,
        html: `<b>Your OTP is: ${code}</b><p>It expires in 10 minutes.</p>`,
      });
    } catch (error) {
      console.error('[EmailService] Failed to send email:', error);
    }
  }
}
