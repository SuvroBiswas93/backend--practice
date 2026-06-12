import { UnauthorizedError } from '@/app/utils/errors/api-error';
import { successResponse } from '@/app/utils/successResponse';
import { asyncHandler } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import { env } from 'process';
import { authService } from './auth.service';
import type { ChangePasswordBody, ForgotPasswordBody, LoginBody, RegisterBody, ResetPasswordBody } from './auth.validation';

function requestMeta(req: Request) {
    return {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
    };
}

function setAccessTokenCookie(res: Response, accessToken: string): void {
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth',
    });
}

function clearAccessTokenCookie(res: Response): void {
    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth',
    });
}

const register = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await authService.register(req.body as RegisterBody, requestMeta(req));
    setAccessTokenCookie(res, result.tokens.accessToken);

    return successResponse(res, {
        statusCode: 201,
        message: 'User registered successfully',
        data: result,
    });
});

const login = asyncHandler(async (req: Request, res: Response, _next: NextFunction) => {
    const result = await authService.login(req.body as LoginBody, requestMeta(req));
    setAccessTokenCookie(res, result.tokens.accessToken);

    return successResponse(res, {
        message: 'Logged in successfully',
        data: result,
    });
});

const logout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    await authService.logout();
    clearAccessTokenCookie(res);

    return successResponse(res, {
        message: 'Logged out successfully',
    });
});

const verifyEmail = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const result = await authService.verifyEmail(req.params.token as string);

    return successResponse(res, {
        message: 'Email verified successfully',
        data: result,
    });
});

const forgotPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const result = await authService.forgotPassword(req.body as ForgotPasswordBody);

    return successResponse(res, {
        message: result.success ? 'Password reset link sent successfully' : 'Email not found',
        data: result,
    });
});

const resetPassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    await authService.resetPassword(req.body as ResetPasswordBody);

    return successResponse(res, {
        message: 'Password reset successfully',
    });
});

const changePassword = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.id) {
        throw new UnauthorizedError('Authentication required');
    }

    await authService.changePassword(req.user.id, req.body as ChangePasswordBody);

    return successResponse(res, {
        message: 'Password changed successfully',
    });
});

const me = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.id) {
        throw new UnauthorizedError('Authentication required');
    }

    const result = await authService.me(req.user.id);

    return successResponse(res, {
        message: 'Current user fetched successfully',
        data: result,
    });
});

const google = async (_req: Request, res: Response) => {
    return successResponse(res, {
        statusCode: 501,
        message: 'Google OAuth is not implemented yet',
    });
};

const googleCallback = async (_req: Request, res: Response) => {
    return successResponse(res, {
        statusCode: 501,
        message: 'Google OAuth callback is not implemented yet',
    });
};

export const authController = {
    register,
    login,
    logout,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
    me,
    google,
    googleCallback,
};

export default authController;
