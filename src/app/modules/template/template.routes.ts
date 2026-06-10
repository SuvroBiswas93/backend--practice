import express, { type Router } from 'express';

import { upload } from '@config';

import { requirePermission } from '@/app/middleware';
import { getAllTemplates, handleTemplateDelete, handleTemplateUpdate, handleTemplateUpload } from './template.controller';

const router: Router = express.Router();

router.get('/', requirePermission('super_admin:read'), getAllTemplates);
router.post('/', requirePermission('super_admin:create'), upload.single('templateFile'), handleTemplateUpload);
router.patch('/:id', requirePermission('super_admin:update'), upload.none(), handleTemplateUpdate);
router.delete('/:id', requirePermission('super_admin:delete'), handleTemplateDelete);

export default router;
