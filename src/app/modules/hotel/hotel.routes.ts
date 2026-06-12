import { enforceHotelScope, requirePermission } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createHotel, deleteHotel, getHotelById, getHotelBySlug, getHotels, hardDeleteHotel, publishHotel, unpublishHotel, updateHotel } from './hotel.controller';
import { createHotelSchema, hotelIdSchema, hotelListQuerySchema, hotelSlugSchema, updateHotelSchema } from './hotel.validation';

const router: Router = express.Router();

router.use(enforceHotelScope);

router.post('/', requirePermission('hotel:create'), validateRequest(createHotelSchema), createHotel);
router.get('/', requirePermission('hotel:read'), validateRequest({ query: hotelListQuerySchema }), getHotels);
router.get('/details/:id', requirePermission('hotel:read'), validateRequest({ params: hotelIdSchema }), getHotelById);
router.get('/:slug', requirePermission('hotel:read'), validateRequest({ params: hotelSlugSchema }), getHotelBySlug);
router.patch('/:id', requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema, body: updateHotelSchema }), updateHotel);
router.delete('/:id/hard', requirePermission('hotel:delete'), validateRequest({ params: hotelIdSchema }), hardDeleteHotel);
router.delete('/:id', requirePermission('hotel:delete'), validateRequest({ params: hotelIdSchema }), deleteHotel);
router.post('/:id/publish', requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema }), publishHotel);
router.post('/:id/unpublish', requirePermission('hotel:update'), validateRequest({ params: hotelIdSchema }), unpublishHotel);

export default router;
