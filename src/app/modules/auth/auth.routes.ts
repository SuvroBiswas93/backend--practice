import express, { type Router } from 'express';

import authController from './auth.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { loginSchema, registerSchema } from './auth.validation';

const router: Router = express.Router();

// POST /api/auth/register No Register new hotel owner
router.post('/register', validateRequest(registerSchema), authController.register);

// POST /api/auth/login No Login with credentials
router.post('/login', validateRequest(loginSchema), authController.login);

// POST /api/auth/refresh No Refresh access token
router.post('/refresh', authController.refresh);

// POST /api/auth/logout Yes Logout and revoke tokens
router.post('/logout', authController.logout);

// GET /api/auth/verify-email/:token No Verify email address
router.get('/verify-email/:token', authController.verifyEmail);

// POST /api/auth/forgot-password No Request password reset
router.post('/forgot-password', authController.forgotPassword);

// POST /api/auth/reset-password No Reset with token
router.post('/reset-password', authController.resetPassword);

// POST /api/auth/change-password Yes Change password
router.post('/change-password', authController.changePassword);

// GET /api/auth/me Yes Get current user profile
router.get('/me', authController.me);

// GET /api/auth/google No Google OAuth login
router.get('/google', authController.google);

// GET /api/auth/google/callback No OAuth callback
router.get('/google/callback', authController.googleCallback);

export default router;
