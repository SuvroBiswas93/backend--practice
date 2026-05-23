import express, { type Router } from 'express';
import {
    createHotel,
    deleteHotel,
    getHotelById,
    getHotels,
    getHotelBySlug,
    publishHotel,
    unpublishHotel,
    updateHotel,
} from './hotel.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createHotelSchema,
    hotelIdSchema,
    hotelListQuerySchema,
    hotelSlugSchema,
    updateHotelSchema,
} from './hotel.validation';

const router: Router = express.Router();

router.post('/', validateRequest(createHotelSchema), createHotel);
router.get('/', validateRequest(hotelListQuerySchema, 'query'), getHotels);
router.get('/:slug', validateRequest(hotelSlugSchema, 'params'), getHotelBySlug);
router.get('/details/:id', validateRequest(hotelIdSchema, 'params'), getHotelById);
router.patch('/:id', validateRequest(hotelIdSchema, 'params'), validateRequest(updateHotelSchema), updateHotel);
router.delete('/:id', validateRequest(hotelIdSchema, 'params'), deleteHotel);
router.post('/:id/publish', validateRequest(hotelIdSchema, 'params'), publishHotel);
router.post('/:id/unpublish', validateRequest(hotelIdSchema, 'params'), unpublishHotel);

export default router;
