import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createGallery, deleteGallery, getGalleries, getGalleryById, updateGallery } from './gallery.controller';
import { createGallerySchema, galleryIdSchema, galleryListQuerySchema, updateGallerySchema } from './gallery.validation';
import { authenticate } from '@/app/middleware/authenticate';

const router: Router = express.Router();

router.get('/', authenticate, validateRequest({ query: galleryListQuerySchema }), getGalleries);
router.get('/:id', authenticate, validateRequest({ params: galleryIdSchema }), getGalleryById);
router.post('/', authenticate, validateRequest(createGallerySchema), createGallery);
router.patch('/:id', authenticate, validateRequest({ params: galleryIdSchema, body: updateGallerySchema }), updateGallery);
router.delete('/:id', authenticate, validateRequest({ params: galleryIdSchema }), deleteGallery);

export default router;
