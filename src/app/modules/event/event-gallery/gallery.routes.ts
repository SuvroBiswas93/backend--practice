import express, { type Router } from 'express';
import {
    createGallery,
    deleteGallery,
    getGalleries,
    getGalleryById,
    updateGallery,
} from './gallery.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createGallerySchema,
    galleryIdSchema,
    galleryListQuerySchema,
    updateGallerySchema,
} from './gallery.validation';

const router: Router = express.Router();

router.get('/', validateRequest(galleryListQuerySchema, 'query'), getGalleries);
router.get('/:id', validateRequest(galleryIdSchema, 'params'), getGalleryById);
router.post('/', validateRequest(createGallerySchema), createGallery);
router.patch('/:id', validateRequest(galleryIdSchema, 'params'), validateRequest(updateGallerySchema), updateGallery);
router.delete('/:id', validateRequest(galleryIdSchema, 'params'), deleteGallery);

export default router;
