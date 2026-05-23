import type { NextFunction, Request, Response } from 'express';
import { env } from '@/app/config/env.config';
import { successResponse } from '@/app/utils/successResponse';
import { UnauthorizedError } from '@/app/utils/errors/api-error';
import { authService } from './auth.service';
import type {
    ChangePasswordBody,
    ForgotPasswordBody,
    LoginBody,
    LogoutBody,
    RefreshBody,
    RegisterBody,
    ResetPasswordBody,
} from './auth.validation';

const refreshCookieName = 'refreshToken';

function requestMeta(req: Request) {
    return {
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
    };
}

function setRefreshCookie(res: Response, refreshToken: string): void {
    res.cookie(refreshCookieName, refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth',
    });
}

function clearRefreshCookie(res: Response): void {
    res.clearCookie(refreshCookieName, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/v1/auth',
    });
}

const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.register(req.body as RegisterBody, requestMeta(req));
        setRefreshCookie(res, result.tokens.refreshToken);

        return successResponse(res, {
            statusCode: 201,
            message: 'User registered successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.login(req.body as LoginBody, requestMeta(req));
        setRefreshCookie(res, result.tokens.refreshToken);

        return successResponse(res, {
            message: 'Logged in successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const body = req.body as RefreshBody;
        const refreshToken = body.refreshToken ?? req.cookies?.[refreshCookieName];
        const result = await authService.refresh(refreshToken, requestMeta(req));
        setRefreshCookie(res, result.tokens.refreshToken);

        return successResponse(res, {
            message: 'Token refreshed successfully',
            data: result,
        });
    } catch (error) {
        clearRefreshCookie(res);
        next(error);
    }
};

const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const body = req.body as LogoutBody;
        const refreshToken = body.refreshToken ?? req.cookies?.[refreshCookieName];
        await authService.logout(refreshToken);
        clearRefreshCookie(res);

        return successResponse(res, {
            message: 'Logged out successfully',
        });
    } catch (error) {
        next(error);
    }
};

const verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.verifyEmail(req.params.token as string);

        return successResponse(res, {
            message: 'Email verified successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await authService.forgotPassword(req.body as ForgotPasswordBody);

        return successResponse(res, {
            message: result.message,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await authService.resetPassword(req.body as ResetPasswordBody);
        clearRefreshCookie(res);

        return successResponse(res, {
            message: 'Password reset successfully',
        });
    } catch (error) {
        next(error);
    }
};

const changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.id) {
            throw new UnauthorizedError('Authentication required');
        }

        await authService.changePassword(req.user.id, req.body as ChangePasswordBody);
        clearRefreshCookie(res);

        return successResponse(res, {
            message: 'Password changed successfully',
        });
    } catch (error) {
        next(error);
    }
};

const me = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user?.id) {
            throw new UnauthorizedError('Authentication required');
        }

        const result = await authService.me(req.user.id);

        return successResponse(res, {
            message: 'Current user fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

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
    refresh,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
    me,
    google,
    googleCallback,
};

export default authController;
