import { errorResponse } from '@utils';
import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

type ZodSchema = z.ZodType<any, z.ZodType, any>;
type ValidationMiddleware = (req: Request, res: Response, next: NextFunction) => void | Promise<void>;

type ValidationSchemas = {
    body?: ZodSchema;
    query?: ZodSchema;
    params?: ZodSchema;
};

export function validateRequest(schema: ZodSchema): ValidationMiddleware;
export function validateRequest(schemas: ValidationSchemas): ValidationMiddleware;

/**
 *   @description Middleware to validate request body, query, and params
 *   @param input: ZodSchema | ValidationSchemas
 *   @returns ValidationMiddleware
 *   @example validateRequest(validateSchema) or validateRequest({ query: validateSchema, params: validateSchema });
 */

export function validateRequest(input: ZodSchema | ValidationSchemas): ValidationMiddleware {
    const isDirectSchema = typeof (input as ZodSchema).safeParseAsync === 'function';
    const schemas: ValidationSchemas = isDirectSchema ? { body: input as ZodSchema } : (input as ValidationSchemas);

    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const locations = Object.keys(schemas) as Array<keyof ValidationSchemas>;

            const results = await Promise.all(
                locations.map(async (loc) => {
                    const schema = schemas[loc];
                    if (!schema) return { loc, success: true, data: null, error: null };

                    const result = await schema.safeParseAsync(req[loc]);
                    return {
                        loc,
                        success: result.success,
                        data: result.success ? result.data : null,
                        error: result.error,
                    };
                }),
            );

            const errorSources: Array<{ field: string; message: string }> = [];
            const validatedData: Partial<Record<keyof ValidationSchemas, unknown>> = {};

            for (const res of results) {
                if (!res.success) {
                    res.error!.issues.forEach((issue) => {
                        errorSources.push({
                            field: `${res.loc}.${issue.path.join('.') || 'root'}`,
                            message: issue.message,
                        });
                    });
                } else if (res.data !== null) {
                    validatedData[res.loc] = res.data;
                }
            }

            if (errorSources.length > 0) {
                errorResponse({
                    res,
                    statusCode: 400,
                    message: 'Validation failed',
                    errorSources,
                });
                return;
            }

            if (validatedData.body) Object.assign(req.body, validatedData.body);
            if (validatedData.query) Object.assign(req.query, validatedData.query);
            if (validatedData.params) Object.assign(req.params, validatedData.params);

            next();
        } catch (error) {
            next(error);
        }
    };
}
