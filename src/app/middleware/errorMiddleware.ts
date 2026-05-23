import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
    public statusCode: number;
    public status: string;
    public isOperational: boolean;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

// 1. Not Found Handler
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`🔍 Not Found - ${req.originalUrl}`, 404));
};

// 2. Global Error Handler
export const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';

    if (process.env.NODE_ENV === 'production') {
        if (!err.isOperational) {
            console.error('ERROR 💥', err);
            statusCode = 500;
            message = 'Something went very wrong!';
        }
    }

    res.status(statusCode).json({
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && {
            errorSources: err,
        }),
    });
};
