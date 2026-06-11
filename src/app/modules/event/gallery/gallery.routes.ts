import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createGallery, deleteGallery, getGalleries, getGalleryById, updateGallery } from './gallery.controller';
import { createGallerySchema, galleryIdSchema, galleryListQuerySchema, updateGallerySchema } from './gallery.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event:read'), validateRequest({ query: galleryListQuerySchema }), getGalleries);
router.get('/:id', requirePermission('event:read'), validateRequest({ params: galleryIdSchema }), getGalleryById);
router.post('/', requirePermission('event:create'), validateRequest(createGallerySchema), createGallery);
router.patch('/:id', requirePermission('event:update'), validateRequest({ params: galleryIdSchema, body: updateGallerySchema }), updateGallery);
router.delete('/:id', requirePermission('event:delete'), validateRequest({ params: galleryIdSchema }), deleteGallery);

export default router;
