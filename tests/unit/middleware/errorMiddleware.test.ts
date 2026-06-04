import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

jest.mock('@/app/config/winston.config', () => ({
    __esModule: true,
    default: { error: jest.fn() },
}));

const PrismaClientKnownRequestError = class PrismaClientKnownRequestError extends Error {
    code: string;
    meta?: Record<string, unknown>;
    clientVersion: string;

    constructor(message: string, { code, clientVersion, meta }: { code: string; clientVersion: string; meta?: Record<string, unknown> }) {
        super(message);
        this.name = 'PrismaClientKnownRequestError';
        this.code = code;
        this.clientVersion = clientVersion;
        this.meta = meta;
    }
};

jest.mock('@db', () => ({
    __esModule: true,
    default: {
        PrismaClientValidationError: class PrismaClientValidationError extends Error {
            constructor(message: string) {
                super(message);
                this.name = 'PrismaClientValidationError';
            }
        },
        PrismaClientKnownRequestError,
    },
}));

import { globalErrorHandler } from '@/app/middleware/errorMiddleware';
import Prisma from '@db';

describe('globalErrorHandler', () => {
    const next = jest.fn() as NextFunction;
    let json: jest.Mock;
    let status: jest.Mock;
    let res: Response;

    const run = (err: unknown, headersSent = false) => {
        json = jest.fn();
        status = jest.fn().mockReturnValue({ json });
        res = { headersSent, status } as unknown as Response;

        globalErrorHandler(err, { path: '/test', method: 'GET' } as Request, res, next);
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('delegates to next when headers were already sent', () => {
        const err = new Error('late failure');
        run(err, true);

        expect(next).toHaveBeenCalledWith(err);
        expect(status).not.toHaveBeenCalled();
    });

    it('maps AppError to the configured status and message', () => {
        run(new AppError(404, 'Not found', [{ path: 'id', message: 'Missing' }]));

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: false,
                message: 'Not found',
                errorSources: [{ path: 'id', message: 'Missing' }],
            }),
        );
    });

    it('maps ZodError issues into errorSources', () => {
        const schema = z.object({ email: z.email() });
        const result = schema.safeParse({ email: 'bad' });
        if (result.success) throw new Error('expected validation failure');

        run(result.error);

        expect(status).toHaveBeenCalledWith(400);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Validation Error',
                errorSources: expect.arrayContaining([expect.objectContaining({ path: 'email' })]),
            }),
        );
    });

    it('maps Prisma unique constraint violations to 409', () => {
        const err = new (Prisma.PrismaClientKnownRequestError as typeof PrismaClientKnownRequestError)('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '7.8.0',
            meta: { target: ['email'] },
        });

        run(err);

        expect(status).toHaveBeenCalledWith(409);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Duplicate record',
                errorSources: [{ path: 'email', message: 'A record with this email already exists.' }],
            }),
        );
    });

    it('maps Prisma record-not-found errors to 404', () => {
        const err = new (Prisma.PrismaClientKnownRequestError as typeof PrismaClientKnownRequestError)('Record not found', {
            code: 'P2025',
            clientVersion: '7.8.0',
        });

        run(err);

        expect(status).toHaveBeenCalledWith(404);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Record not found',
            }),
        );
    });

    it('returns 500 for unknown errors', () => {
        run(new Error('unexpected'));

        expect(status).toHaveBeenCalledWith(500);
        expect(json).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'Internal Server Error',
                errorSources: [],
            }),
        );
    });
});
