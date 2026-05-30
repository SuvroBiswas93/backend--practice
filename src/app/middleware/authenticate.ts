import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import z from 'zod';

interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    hotelId?: string;
    planTier?: string;
    iat: number;
    exp: number;
}

const jwtSchema = z.object({
    sub: z.string(),
    email: z.string(),
    role: z.string(),
    hotelId: z.string().optional(),
    planTier: z.string().optional(),
    iat: z.number(),
    exp: z.number(),
});

export function authenticate(req: Request, res: Response, next: NextFunction): void {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.replace('Bearer ', '') || req.cookies?.accessToken;

        if (!token) {
            res.status(401).json({ error: 'No token provided' });
            return;
        }

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as JwtPayload;
        req.user = jwtSchema.parse(decoded);

        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

export function authorize(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized: Authentication required' });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
            return;
        }

        next();
    };
}
