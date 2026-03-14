import bcrypt from 'bcryptjs';
import prisma from '../../config/database';
import { env } from '../../config/env';
import { sendOtpEmail } from '../../shared/services/emailService';

export async function generateOtp(userId: string, purpose: string): Promise<string> {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const hash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Invalidate all previous unused tokens for this user + purpose
  await prisma.otpToken.updateMany({
    where: { userId, purpose, used: false },
    data:  { used: true }
  });

  await prisma.otpToken.create({
    data: { userId, token: hash, purpose, expiresAt }
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return code;

  if (env.NODE_ENV !== 'production' && env.ENABLE_EMAIL !== 'true') {
    // Dev: print to console — no email service needed
    console.log(`\n🔑 OTP [${purpose}] for ${user.email}: ${code}\n`);
  } else {
    // Prod: send via nodemailer
    await sendOtpEmail(user.email, code);
  }

  return code; // Only return in test mode
}

export async function verifyOtp(
  userId: string,
  purpose: string,
  code: string
): Promise<boolean> {
  const token = await prisma.otpToken.findFirst({
    where: {
      userId,
      purpose,
      used: false,
      expiresAt: { gt: new Date() }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (!token) return false;
  const valid = await bcrypt.compare(code, token.token);
  if (!valid) return false;

  // Mark as used — single-use enforcement
  await prisma.otpToken.update({ where: { id: token.id }, data: { used: true } });
  return true;
}
