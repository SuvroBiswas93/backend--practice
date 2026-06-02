export class AppError extends Error {
    public statusCode: number;
    public message: string;
    public errorSources: { path: string; message: string }[];
    public isOperational: boolean;

    constructor(statusCode: number, message: string, errorSources: { path: string; message: string }[] = [], isOperational: boolean = true) {
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.errorSources = errorSources;
        this.isOperational = isOperational;

        // Error capturing stack traces
        Error.captureStackTrace(this, this.constructor);
    }
}
