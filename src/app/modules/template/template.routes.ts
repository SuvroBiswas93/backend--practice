import express, { type Router } from 'express';

import { upload } from '@config/multer.config';

import { getAllTemplates, handleTemplateDelete, handleTemplateUpdate, handleTemplateUpload } from './template.controller';

const router: Router = express.Router();


router.get('/', getAllTemplates)
router.post('/', upload.single('templateFile'), handleTemplateUpload);
router.patch('/:id', upload.none(), handleTemplateUpdate);
router.delete('/:id', handleTemplateDelete);

export default router;



