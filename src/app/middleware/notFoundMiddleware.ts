import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
    next(new AppError(404, `Route ${req.path} not found`));
};
