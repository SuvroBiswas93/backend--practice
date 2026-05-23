import express, { type Router } from 'express';
import { authenticate } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import authController from './auth.controller';
import {
    changePasswordSchema,
    forgotPasswordSchema,
    loginSchema,
    logoutSchema,
    refreshSchema,
    registerSchema,
    resetPasswordSchema,
    verifyEmailParamsSchema,
} from './auth.validation';

const router: Router = express.Router();

router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/refresh', validateRequest(refreshSchema), authController.refresh);
router.post('/logout', validateRequest(logoutSchema), authController.logout);

router.get('/verify-email/:token', validateRequest(verifyEmailParamsSchema, 'params'), authController.verifyEmail);
router.post('/forgot-password', validateRequest(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validateRequest(resetPasswordSchema), authController.resetPassword);

router.post(
    '/change-password',
    authenticate,
    validateRequest(changePasswordSchema),
    authController.changePassword,
);

router.get('/me', authenticate, authController.me);

router.get('/google', authController.google);
router.get('/google/callback', authController.googleCallback);

export default router;
