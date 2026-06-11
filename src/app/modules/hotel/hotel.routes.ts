import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createHotel, deleteHotel, getHotelById, getHotelBySlug, getHotels, hardDeleteHotel, publishHotel, unpublishHotel, updateHotel } from './hotel.controller';
import { createHotelSchema, hotelIdSchema, hotelListQuerySchema, hotelSlugSchema, updateHotelSchema } from './hotel.validation';

const router: Router = express.Router();

router.post('/', validateRequest(createHotelSchema), createHotel);
router.get('/', validateRequest({ query: hotelListQuerySchema }), getHotels);
router.get('/details/:id', validateRequest({ params: hotelIdSchema }), getHotelById);
router.get('/:slug', validateRequest({ params: hotelSlugSchema }), getHotelBySlug);
router.patch('/:id', validateRequest({ params: hotelIdSchema, body: updateHotelSchema }), updateHotel);
router.delete('/:id/hard', validateRequest({ params: hotelIdSchema }), hardDeleteHotel);
router.delete('/:id', validateRequest({ params: hotelIdSchema }), deleteHotel);
router.post('/:id/publish', validateRequest({ params: hotelIdSchema }), publishHotel);
router.post('/:id/unpublish', validateRequest({ params: hotelIdSchema }), unpublishHotel);

export default router;
