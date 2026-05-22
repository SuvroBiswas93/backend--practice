import { StatusCodes } from 'http-status-codes';

// ─── Base Custom API Error ───────────────────────────────────────────────────

export class ApiError extends Error {
    readonly statusCode: number;
    readonly isOperational: boolean;

    constructor(
        statusCode: number,
        message: string,
        isOperational = true,
        stack = '',
    ) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        
        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

// ─── Reusable Extended HTTP Errors ───────────────────────────────────────────

export class NotFoundError extends ApiError {
    constructor(message: string) {
        super(StatusCodes.NOT_FOUND, message);
        this.name = 'NotFoundError';
    }
}

export class ConflictError extends ApiError {
    constructor(message: string) {
        super(StatusCodes.CONFLICT, message);
        this.name = 'ConflictError';
    }
}

export class ValidationError extends ApiError {
    constructor(message: string) {
        super(StatusCodes.BAD_REQUEST, message);
        this.name = 'ValidationError';
    }
}

export class UnauthorizedError extends ApiError {
    constructor(message: string = 'Unauthorized access') {
        super(StatusCodes.UNAUTHORIZED, message);
        this.name = 'UnauthorizedError';
    }
}

export class ForbiddenError extends ApiError {
    constructor(message: string = 'Forbidden request') {
        super(StatusCodes.FORBIDDEN, message);
        this.name = 'ForbiddenError';
    }
}
