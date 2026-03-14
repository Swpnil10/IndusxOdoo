import { Router } from 'express';
import { signup, verifyOtp, login, refresh, logout, forgotPassword, resetPassword } from './auth.controller';
import { requireAuth } from '../../shared/middleware/auth.middleware';

const router = Router();

router.post('/signup', signup);
router.post('/verify-otp', verifyOtp);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
