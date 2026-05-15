import type { NextFunction, Request, Response } from "express";
import PrettyError from "pretty-error";

export const pretty = new PrettyError();

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
    const error = new Error(`🚫 Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

export const globalErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    const status = statusCode < 400 ? 500 : statusCode;
    console.log(pretty.render(err));
    res.status(status).json({
        success: false,
        message: err.message || "Internal Server Error",
        ...(process.env.NODE_ENV === "development" && { stack: pretty.render(err.stack || "") }),
    });
};
