import { enforceHotelScope, requirePermission } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createHotel, deleteHotel, getHotelById, getHotelBySlug, getHotels, hardDeleteHotel, publishHotel, unpublishHotel, updateHotel } from './hotel.controller';
import { createHotelSchema, hotelIdSchema, hotelListQuerySchema, hotelSlugSchema, updateHotelSchema } from './hotel.validation';

const router: Router = express.Router();

router.post('/', requirePermission('hotel:create'), validateRequest(createHotelSchema), createHotel);
router.get('/', requirePermission('hotel:read'), validateRequest({ query: hotelListQuerySchema }), getHotels);
router.get('/details/:id', enforceHotelScope, requirePermission('hotel:read'), validateRequest({ params: hotelIdSchema }), getHotelById);
router.get('/:slug', requirePermission('hotel:read'), validateRequest({ params: hotelSlugSchema }), getHotelBySlug);
router.patch('/:id', enforceHotelScope, requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema, body: updateHotelSchema }), updateHotel);
router.delete('/:id/hard', enforceHotelScope, requirePermission('hotel:delete'), validateRequest({ params: hotelIdSchema }), hardDeleteHotel);
router.delete('/:id', enforceHotelScope, requirePermission('hotel:delete'), validateRequest({ params: hotelIdSchema }), deleteHotel);
router.post('/:id/publish', enforceHotelScope, requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema }), publishHotel);
router.post('/:id/unpublish', enforceHotelScope, requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema }), unpublishHotel);

export default router;
