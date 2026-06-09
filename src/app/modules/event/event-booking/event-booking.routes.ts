import express, { type Router } from 'express';
import {
    cancelEventBooking,
    confirmEventBooking,
    createEventBooking,
    getEventBookingById,
    getEventBookings,
    getUserEventBookings,
    updateEventBookingPaymentStatus,
} from './event-booking.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createEventBookingSchema, eventBookingIdSchema, eventBookingListQuerySchema, updateEventBookingSchema } from './event-booking.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', validateRequest(createEventBookingSchema), createEventBooking);
router.get('/me', getUserEventBookings);
router.get('/', validateRequest({ query: eventBookingListQuerySchema }), getEventBookings);
router.get('/:id', validateRequest({ params: eventBookingIdSchema }), getEventBookingById);
router.patch('/:id/cancel', validateRequest({ params: eventBookingIdSchema }), cancelEventBooking);
router.patch('/:id/confirm', validateRequest({ params: eventBookingIdSchema }), confirmEventBooking);
router.patch('/:id', validateRequest({ params: eventBookingIdSchema, body: updateEventBookingSchema }), updateEventBookingPaymentStatus);

export default router;
