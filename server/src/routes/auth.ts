import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/authController';
import { requireAuth, requireCapability } from '../middleware/auth';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many registration attempts. Please try again later.' },
});

router.post('/login', loginLimiter, authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', requireAuth, authController.me);
router.post('/register', registerLimiter, authController.register);
router.post('/verify-email', authController.verifyEmail);
router.post('/forgot-password', loginLimiter, authController.forgotPassword);
router.post('/reset-password', loginLimiter, authController.resetPassword);
router.post('/change-password', requireAuth, authController.changePassword);
router.patch('/profile', requireAuth, authController.updateProfile);
router.post('/invite', requireAuth, requireCapability('users.invite'), authController.inviteStaff);
router.get('/invite/:token', authController.previewInvite);
router.post('/accept-invite', authController.acceptInvite);
router.get('/roles', requireAuth, requireCapability('users.view', 'users.invite', 'roles.manage'), authController.listRoles);

export default router;
