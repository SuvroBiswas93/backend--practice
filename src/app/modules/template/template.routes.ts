import express, { type Router } from 'express';

import { upload } from '@config/multer.config';

import { handleTemplateUpdate, handleTemplateUpload } from './template.controller';

const router: Router = express.Router();

router.post('/', upload.single('templateFile'), handleTemplateUpload);
router.patch('/:id', upload.none(), handleTemplateUpdate);

export default router;



