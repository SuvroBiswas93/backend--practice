import { validateRequest } from '@/app/middleware/zodValidation';
import { prisma } from '@/lib/prisma';
import type { NextFunction, Request, Response, Router } from 'express';
import express from 'express';
import authValidation from './auth.validation';

const router: Router = express.Router();

router.get('/', validateRequest(authValidation.login), async (req: Request, res: Response, next: NextFunction) => {
    const users = await prisma.user.findMany();
    console.log('🚀 ~ auth.routes.ts:9 ~ users:', users);
    res.send(users);
});

export default router;
