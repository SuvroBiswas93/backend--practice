import express, { type Router } from 'express';

import { upload } from '@config/multer.config';

import { getAllTemplates, handleTemplateDelete, handleTemplateUpdate, handleTemplateUpload } from './template.controller';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();


router.get('/', requirePermission('super_admin:read'), getAllTemplates)
router.post('/', requirePermission('super_admin:create'), upload.single('templateFile'), handleTemplateUpload);
router.patch('/:id', requirePermission('super_admin:update'), upload.none(), handleTemplateUpdate);
router.delete('/:id', requirePermission('super_admin:delete'), handleTemplateDelete);

export default router;
