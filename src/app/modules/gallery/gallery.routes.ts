import express, { type Router } from 'express';
import { createGallery, deleteGallery, getGalleries, getGalleryById, updateGallery, getGalleriesByType } from './gallery.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createGallerySchema, galleryIdSchema, galleryListQuerySchema, updateGallerySchema } from './gallery.validation';
import { authenticate, authorize } from '@/app/middleware';

const router: Router = express.Router();

// Public routes
router.get('/', validateRequest({ query: galleryListQuerySchema }), getGalleries);
router.get('/:id', validateRequest({ params: galleryIdSchema }), getGalleryById);
router.get('/type/filter', getGalleriesByType);

// Protected routes - SUPER_ADMIN and OWNER only
router.post('/', authenticate, authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'), validateRequest(createGallerySchema), createGallery);

router.patch('/:id', authenticate, authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'), validateRequest({ params: galleryIdSchema, body: updateGallerySchema }), updateGallery);

router.delete('/:id', authenticate, authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'), validateRequest({ params: galleryIdSchema }), deleteGallery);

export default router;
