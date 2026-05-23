import type { Response } from 'express';

interface ErrorResponse {
    res: Response;
    statusCode?: number;
    message: string;
    errorSources?: any[];
}

/**
 * @description Error response
 * @param {Response} res - Response object
 * @param {number} statusCode - Status code
 * @param {string} message - Message
 * @param {any[]} errorSources - Error sources
 * @returns {void}
 */
const errorResponse = ({ res, statusCode = 400, message, errorSources }: ErrorResponse) => {
    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        ...(errorSources && { errorSources }),
    });
};

export default errorResponse;
