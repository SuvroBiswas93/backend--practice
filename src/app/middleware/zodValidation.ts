import errorResponse from '@utils/errorResponse';
import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

type ValidationSchemas = {
    body?: ZodType<any>;
    query?: ZodType<any>;
    params?: ZodType<any>;
};

export const validateRequest = (schemas: ValidationSchemas) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const locations = Object.keys(schemas) as Array<keyof ValidationSchemas>;

            // Parallel validation
            const results = await Promise.all(
                locations.map(async (loc) => {
                    const schema = schemas[loc];
                    if (!schema) return { loc, success: true, data: null, error: null };

                    const result = await schema.safeParseAsync(req[loc]);
                    return { loc, success: result.success, data: result.success ? result.data : null, error: result.error };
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
                return errorResponse({
                    res,
                    statusCode: 400,
                    message: 'Validation failed',
                    errorSources,
                });
            }

            // Assign validated data
            if (validatedData.body) req.body = validatedData.body;
            if (validatedData.query) req.query = validatedData.query as any;
            if (validatedData.params) req.params = validatedData.params as any;

            next();
        } catch (error) {
            next(error);
        }
    };
};
