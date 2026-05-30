import { AppError } from '@utils';
import type { NextFunction, Request, Response } from 'express';

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(404, `🔍 Not Found - ${req.originalUrl}`));
};
