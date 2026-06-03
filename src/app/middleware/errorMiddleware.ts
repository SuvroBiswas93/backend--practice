import Prisma from '@db';
import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import logger from '../config/winston.config';

type ErrorSource = { path: string; message: string };

const isDevelopment = process.env.NODE_ENV === 'development';

const mapPrismaValidationError = (message: string): ErrorSource[] => {
    if (message.includes('Unknown argument')) {
        const match = message.match(/Unknown argument `(\w+)`/);
        const field = match?.[1] ?? 'unknown_field';

        return [
            {
                path: field,
                message: `Invalid field '${field}'. Please check your request data or schema.`,
            },
        ];
    }

    if (message.includes('Argument') && message.includes('is missing')) {
        const match = message.match(/Argument `(\w+)` is missing/);
        const field = match?.[1] ?? 'unknown_field';

        return [
            {
                path: field,
                message: `Required field '${field}' is missing.`,
            },
        ];
    }

    return [
        {
            path: 'schema',
            message: 'Database schema mismatch. Please contact support.',
        },
    ];
};

const mapPrismaKnownRequestError = (err: InstanceType<typeof Prisma.PrismaClientKnownRequestError>): { statusCode: number; message: string; errorSources: ErrorSource[] } => {
    switch (err.code) {
        case 'P2002': {
            const target = (err.meta?.target as string[] | undefined)?.join(', ') ?? 'field';
            return {
                statusCode: 409,
                message: 'Duplicate record',
                errorSources: [{ path: target, message: `A record with this ${target} already exists.` }],
            };
        }
        case 'P2025':
            return {
                statusCode: 404,
                message: 'Record not found',
                errorSources: [{ path: 'id', message: 'The requested record does not exist.' }],
            };
        case 'P2003':
            return {
                statusCode: 400,
                message: 'Invalid reference',
                errorSources: [{ path: 'foreign_key', message: 'Related record does not exist.' }],
            };
        default:
            return {
                statusCode: 500,
                message: 'Database error',
                errorSources: [],
            };
    }
};

export const globalErrorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        return next(err);
    }

    if (process.env.NODE_ENV !== 'production') {
        console.error('🔴 Error:', err);
    }

    let statusCode = 500;
    let message = 'Internal Server Error';
    let errorSources: ErrorSource[] = [];
    let shouldLog = true;

    if (err instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        message = 'Data validation failed';
        errorSources = mapPrismaValidationError(err.message);

        logger.error('PrismaValidationError:', {
            message: err.message,
            stack: err.stack,
            path: req.path,
            method: req.method,
            timestamp: new Date().toISOString(),
        });
        shouldLog = false;
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        const mapped = mapPrismaKnownRequestError(err);
        statusCode = mapped.statusCode;
        message = mapped.message;
        errorSources = mapped.errorSources;

        if (statusCode >= 500) {
            logger.error('PrismaKnownRequestError:', {
                code: err.code,
                meta: err.meta,
                path: req.path,
                method: req.method,
                timestamp: new Date().toISOString(),
            });
        }
        shouldLog = statusCode >= 500;
    } else if (err instanceof ZodError) {
        statusCode = 400;
        message = 'Validation Error';
        errorSources = err.issues.map((issue) => ({
            path: issue.path.length > 0 ? issue.path.join('.') : 'root',
            message: issue.message,
        }));
        shouldLog = false;
    } else if (err instanceof Error && err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Session expired. Please login again';
        shouldLog = false;
    } else if (err instanceof Error && err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid or expired token';
        shouldLog = false;
    } else if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        errorSources = err.errorSources;
        shouldLog = !err.isOperational;
    }

    if (shouldLog) {
        logger.error('Unhandled error:', {
            message: err instanceof Error ? err.message : String(err),
            stack: err instanceof Error ? err.stack : undefined,
            path: req.path,
            method: req.method,
            timestamp: new Date().toISOString(),
        });
    }

    res.status(statusCode).json({
        success: false,
        message,
        errorSources,
        ...(isDevelopment &&
            err instanceof Error && {
                stack: err.stack,
                timestamp: new Date().toUTCString(),
            }),
    });
};
