import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createGallery, deleteGallery, getGalleries, getGalleryById, updateGallery } from './gallery.controller';
import { createGallerySchema, galleryIdSchema, galleryListQuerySchema, updateGallerySchema } from './gallery.validation';
import { authenticate } from '@/app/middleware/authenticate';

const router: Router = express.Router();

router.get('/', validateRequest({ query: galleryListQuerySchema }), getGalleries);
router.get('/:id',validateRequest({ params: galleryIdSchema }), getGalleryById);
router.post('/',  validateRequest(createGallerySchema), createGallery);
router.patch('/:id',  validateRequest({ params: galleryIdSchema, body: updateGallerySchema }), updateGallery);
router.delete('/:id', validateRequest({ params: galleryIdSchema }), deleteGallery);

export default router;
