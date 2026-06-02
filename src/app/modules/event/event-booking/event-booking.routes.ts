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
import {
    createEventBookingSchema,
    eventBookingIdSchema,
    eventBookingListQuerySchema,
    updateEventBookingSchema,
} from './event-booking.validation';

const router: Router = express.Router();

router.post('/', validateRequest(createEventBookingSchema), createEventBooking);
router.get('/me', getUserEventBookings);
router.get('/', validateRequest(eventBookingListQuerySchema, 'query'), getEventBookings);
router.get('/:id', validateRequest(eventBookingIdSchema, 'params'), getEventBookingById);
router.patch('/:id/cancel', validateRequest(eventBookingIdSchema, 'params'), cancelEventBooking);
router.patch('/:id/confirm', validateRequest(eventBookingIdSchema, 'params'), confirmEventBooking);
router.patch('/:id', validateRequest(eventBookingIdSchema, 'params'), validateRequest(updateEventBookingSchema), updateEventBookingPaymentStatus);

export default router;
