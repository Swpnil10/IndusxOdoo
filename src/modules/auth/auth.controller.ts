import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as authService from './auth.service';
import { ok } from '../../shared/utils/response';
import { BusinessError } from '../../shared/middleware/errorHandler';

const signupSchema = z.object({ email: z.string().email(), password: z.string().min(6), fullName: z.string().min(2) });
export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const data = signupSchema.parse(req.body);
    const result = await authService.signup(data);
    res.json(ok(result));
  } catch (err) { next(err); }
}

const verifyOtpSchema = z.object({ userId: z.string(), purpose: z.string(), code: z.string().length(6) });
export async function verifyOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const data = verifyOtpSchema.parse(req.body);
    if (data.purpose === 'verify_email') {
      const result = await authService.verifyEmail(data.userId, data.code);
      res.json(ok(result));
    } else {
      throw new BusinessError('Invalid purpose. Try reset-password?', 400);
    }
  } catch (err) { next(err); }
}

const loginSchema = z.object({ email: z.string().email(), password: z.string() });
export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data);
    res.json(ok(result));
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    // Usually sent as cookie, or from body. Based on readme: Cookie: refreshToken
    const match = req.headers.cookie?.match(/refreshToken=([^;]+)/);
    const token = match?.[1];
    if (!token) throw new BusinessError('Missing refresh token', 401);
    
    const result = await authService.refresh(token);
    res.json(ok(result));
  } catch (err) { next(err); }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const jti = req.user?.jti;
    if (jti) await authService.logout(jti);
    res.json(ok({ message: 'Logged out' }));
  } catch (err) { next(err); }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const email = z.string().email().parse(req.body.email);
    const result = await authService.forgotPassword(email);
    res.json(ok(result));
  } catch(err) { next(err); }
}

const resetPwdSchema = z.object({ userId: z.string(), code: z.string(), newPassword: z.string().min(6) });
export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    const data = resetPwdSchema.parse(req.body);
    const result = await authService.resetPassword(data);
    res.json(ok(result));
  } catch(err) { next(err); }
}
