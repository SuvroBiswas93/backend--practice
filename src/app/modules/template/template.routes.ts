import express, { type Router } from 'express';

import { upload } from '@config/multer.config';

import {  handleTemplateUpload, handleTemplateUpdate } from './template.controller';

const router: Router = express.Router();

// router.get('/', handleGetAllTemplates);
// router.get('/:id', handleGetTemplateByID);
router.post('/', upload.single('templateFile'), handleTemplateUpload);
router.post('/', upload.single('templateFile'), handleTemplateUpdate);

export default router;



