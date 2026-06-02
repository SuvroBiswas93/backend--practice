import { notFoundHandler } from '@/app/middleware/notFoundMiddleware';
import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';

describe('notFoundHandler', () => {
    const next = jest.fn() as NextFunction;
    const res = {} as Response;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('forwards a 404 AppError without exposing the query string', () => {
        const req = {
            path: '/api/v1/missing',
            originalUrl: '/api/v1/missing?token=secret',
        } as Request;

        notFoundHandler(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        const err = (next as jest.Mock).mock.calls[0][0];
        expect(err).toBeInstanceOf(AppError);
        expect(err.statusCode).toBe(404);
        expect(err.message).toBe('Route /api/v1/missing not found');
        expect(err.message).not.toContain('token=secret');
    });
});
