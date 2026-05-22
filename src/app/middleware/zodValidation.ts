import errorResponse from '@utils/errorResponse';
import type { NextFunction, Request, Response } from 'express';
import { ZodObject } from 'zod';

export type ValidationLocation = 'body' | 'query' | 'params';

/**
 * Middleware to validate request body, query, or params using Zod
 * @param {schema} - Zod schema
 * @param {location} - 'body', 'query', or 'params'
 * @returns - Middleware function
 * @example - used in routes app.use(validateRequest(createUserSchema, 'body'));
 */

// pls make sure request body, query, and params type extends ZodObject

export const validateRequest = <T extends ZodObject>(schema: T, location: ValidationLocation = 'body') => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await schema.safeParseAsync(req[location]);

            if (!result.success) {
                const formattedErrors = result.error!.issues.map((err) => ({
                    field: err.path.join('.') || 'root',
                    message: err.message,
                }));

                return errorResponse({
                    res,
                    statusCode: 400,
                    message: 'Validation failed',
                    errorSources: formattedErrors,
                });
            }
            Object.defineProperty(req, location, {
                value: result.data,
                writable: true,
                enumerable: true,
                configurable: true,
            });

            next();
        } catch (error) {
            next(error);
        }
    };
};
