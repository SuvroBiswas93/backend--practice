import type { Response } from "express";

export function successResponse(res: Response, statusCode: number, message: string, data?: any) {
    return res.status(statusCode).json({
        status: "success",
        message,
        ...(data && { data }),
    });
}
