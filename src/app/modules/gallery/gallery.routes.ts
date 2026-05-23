import express, { type Router } from 'express';
import {
    createGallery,
    deleteGallery,
    getGalleries,
    getGalleryById,
    updateGallery,
    getGalleriesByType,
} from './gallery.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createGallerySchema,
    galleryIdSchema,
    galleryListQuerySchema,
    updateGallerySchema,
} from './gallery.validation';
import { authenticate, authorize } from '@/app/middleware';

const router: Router = express.Router();

// Public routes
router.get('/', validateRequest(galleryListQuerySchema, 'query'), getGalleries);
router.get('/:id', validateRequest(galleryIdSchema, 'params'), getGalleryById);
router.get('/type/filter', getGalleriesByType);

// Protected routes - SUPER_ADMIN and OWNER only
router.post(
    '/',
    authenticate(),
    authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'),
    validateRequest(createGallerySchema),
    createGallery
);

router.patch(
    '/:id',
    authenticate(),
    authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'),
    validateRequest(galleryIdSchema, 'params'),
    validateRequest(updateGallerySchema),
    updateGallery
);

router.delete(
    '/:id',
    authenticate(),
    authorize('SUPER_ADMIN', 'OWNER', 'ADMIN'),
    validateRequest(galleryIdSchema, 'params'),
    deleteGallery
);

export default router;
