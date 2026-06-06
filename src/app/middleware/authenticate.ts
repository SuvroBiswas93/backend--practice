import { env } from '@/app/config/env.config';
import { AppError, asyncHandler } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import z from 'zod';

interface JwtPayload {
    id: string;
    email: string;
    role: string;
    roleId: string;
    iat: number;
    exp: number;
}

const jwtSchema = z.object({
    id: z.string(),
    email: z.string(),
    role: z.string(),
    roleId: z.uuid(),
    iat: z.number(),
    exp: z.number(),
});

/**
 * @description This function is used to authenticate the user.
 * @param {Request} req - Request object
 * @param {Response} res - Response object
 * @param {NextFunction} next - Next function
 * @returns {Promise<void>} - Promise
 */

export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '') || req.cookies?.accessToken;

    if (req.isPublicRoute) return next();
    if (!token) return next(new AppError(401, 'Authentication required'));

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const payload = jwtSchema.parse(decoded);

    req.user = {
        id: payload.id,
        email: payload.email,
        role: {
            name: payload.role,
            id: payload.roleId,
        },
    };

    next();
});
