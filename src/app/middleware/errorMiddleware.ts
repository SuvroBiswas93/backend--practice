import Prisma from '@db';
import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import logger from '../config/winston.config';

export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    //  Log Error
    if (process.env.NODE_ENV !== 'production') {
        console.error('🔴 Error:', err);
    }

    let statusCode = 500;
    let message = 'Internal Server Error';
    let errorSources: { path: string | undefined; message: string }[] = [];

    //  Prisma Known Errors
    if (err instanceof Prisma.PrismaClientValidationError) {
        statusCode = 400;
        message = 'Data validation failed';

        const errorString = err.message;

        if (errorString.includes('Unknown argument')) {
            const match = errorString.match(/Unknown argument `(\w+)`/);
            const field = match ? match[1] : 'unknown_field';

            errorSources = [
                {
                    path: field,
                    message: `Invalid field '${field}'. Please check your request data or schema.`,
                },
            ];
        } else if (errorString.includes('Argument')) {
            const match = errorString.match(/Argument `(\w+)` is missing/);
            const field = match ? match[1] : 'unknown_field';
            errorSources = [
                {
                    path: field,
                    message: `Required field '${field}' is missing.`,
                },
            ];
        } else {
            errorSources = [
                {
                    path: 'schema',
                    message: 'Database schema mismatch. Please contact support.',
                },
            ];
        }

        logger.error('PrismaValidationError:', {
            message: err.message,
            stack: err.stack,
            path: req.path,
            method: req.method,
            timestamp: new Date().toISOString(),
        });
    }

    //  Zod Validation Errors
    else if (err.name === 'ZodError') {
        statusCode = 400;
        message = 'Validation Error';
        errorSources = err.issues.map((issue: any) => ({
            path: issue.path.join('.'),
            message: issue.message,
        }));
    }

    //  JWT Errors
    else if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid or expired token';
    } else if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Session expired. Please login again';
    }

    //  Custom AppError
    else if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        errorSources = err.errorSources;
    }

    res.status(statusCode).json({
        success: false,
        message,
        errorSources,
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            timestamp: new Date().toUTCString(),
        }),
    });
};
