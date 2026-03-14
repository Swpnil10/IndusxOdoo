import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createId } from '@paralleldrive/cuid2';
import prisma from '../../config/database';
import { env } from '../../config/env';
import { generateOtp, verifyOtp } from './otp.service';
import { BusinessError } from '../../shared/middleware/errorHandler';

export async function signup(data: any) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new BusinessError('Email already in use', 409, 'CONFLICT');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: { id: createId(), email: data.email, fullName: data.fullName, passwordHash }
  });

  await generateOtp(user.id, 'verify_email');
  return { userId: user.id, message: 'OTP sent to email' };
}

export async function verifyEmail(userId: string, code: string) {
  const valid = await verifyOtp(userId, 'verify_email', code);
  if (!valid) throw new BusinessError('Invalid or expired OTP', 400);

  await prisma.user.update({ where: { id: userId }, data: { isVerified: true } });
  return loginUser(userId);
}

export async function login(data: any) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !user.isActive) throw new BusinessError('Invalid credentials or inactive user', 401);

  const valid = await bcrypt.compare(data.password, user.passwordHash);
  if (!valid) throw new BusinessError('Invalid credentials', 401);
  if (!user.isVerified) throw new BusinessError('Email not verified', 403);

  return loginUser(user.id);
}

async function loginUser(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });

  const jti = createId();
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email, role: user.role, jti },
    env.JWT_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRY as any }
  );

  const refreshToken = jwt.sign(
    { sub: user.id, jti },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRY as any }
  );

  return { accessToken, refreshToken, user: { id: user.id, email: user.email, role: user.role, fullName: user.fullName } };
}

export async function refresh(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as any;
    const revoked = await prisma.revokedToken.findUnique({ where: { jti: payload.jti } });
    if (revoked) throw new Error();

    return loginUser(payload.sub);
  } catch {
    throw new BusinessError('Invalid refresh token', 401);
  }
}

export async function logout(jti: string, expOffsetHours = 24 * 7) {
  const expiresAt = new Date(Date.now() + expOffsetHours * 60 * 60 * 1000);
  await prisma.revokedToken.create({ data: { jti, expiresAt } });
  return { message: 'Logged out successfully' };
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) return { message: 'If email exists, OTP sent' }; // Silent fail

  await generateOtp(user.id, 'reset_password');
  return { userId: user.id, message: 'OTP sent' };
}

export async function resetPassword(data: any) {
  const valid = await verifyOtp(data.userId, 'reset_password', data.code);
  if (!valid) throw new BusinessError('Invalid OTP', 400);

  const passwordHash = await bcrypt.hash(data.newPassword, 10);
  await prisma.user.update({ where: { id: data.userId }, data: { passwordHash } });
  return { message: 'Password updated successfully' };
}
