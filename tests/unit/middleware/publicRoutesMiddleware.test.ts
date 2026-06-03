import { allowPublicRoutes } from '@/app/middleware/publicRoutesMiddleware';
import { PUBLIC_ROUTES } from '@/app/config/publicRoutes';
import type { NextFunction, Request, Response } from 'express';

describe('allowPublicRoutes', () => {
    const middleware = allowPublicRoutes(PUBLIC_ROUTES);
    const next = jest.fn() as NextFunction;
    const res = {} as Response;

    const run = (path: string) => {
        const req = { path } as Request;
        middleware(req, res, next);
        return req.isPublicRoute;
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('marks root and health-style paths as public', () => {
        expect(run('/')).toBe(true);
        expect(run('/api/v1')).toBe(true);
    });

    it('marks auth routes under /api/v1 as public', () => {
        expect(run('/api/v1/auth/login')).toBe(true);
        expect(run('/api/v1/auth/register')).toBe(true);
        expect(run('/api/v1/auth/google/callback')).toBe(true);
    });

    it('marks swagger docs and nested assets as public', () => {
        expect(run('/api-docs')).toBe(true);
        expect(run('/api-docs/swagger-ui.css')).toBe(true);
    });

    it('does not mark protected or lookalike paths as public', () => {
        expect(run('/api/v1/hotels')).toBe(false);
        expect(run('/api/v1/auth/login-evil')).toBe(false);
        expect(run('/api/v1something/auth/login')).toBe(false);
    });
});
