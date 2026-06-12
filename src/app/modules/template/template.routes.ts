import express, { type Router } from 'express';
import { upload } from '@config';
import { validateRequest } from '@/app/middleware/zodValidation';
import { requirePermission } from '@/app/middleware';
import { templateIdSchema, templateListQuerySchema, templateUpdateBodySchema } from './template.validation';
import { handleTemplateUpload, handleTemplateUpdate, getAllTemplates, handleTemplateDelete } from './template.controller';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '@utils';

const parseTemplateData = async (req: Request, _res: Response, next: NextFunction) => {
    try {
        const result = templateUpdateBodySchema.safeParse(req.body);
        if (!result.success) {
            throw new AppError(400, 'Invalid template data');
        }
        (req as any).parsedTemplateData = result.data;
        next();
    } catch (error) {
        next(error);
    }
};

const router: Router = express.Router();

router.get('/', requirePermission('template:read'), validateRequest({ query: templateListQuerySchema }), getAllTemplates);
router.post('/', requirePermission('template:create'), upload.single('templateFile'), parseTemplateData, handleTemplateUpload);
router.patch('/:id', requirePermission('template:update'), upload.none(), validateRequest({ params: templateIdSchema }), parseTemplateData, handleTemplateUpdate);
router.delete('/:id', requirePermission('template:delete'), validateRequest({ params: templateIdSchema }), handleTemplateDelete);

export default router;
