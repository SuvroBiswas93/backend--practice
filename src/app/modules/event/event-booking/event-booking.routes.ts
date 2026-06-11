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
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', requirePermission('event-booking:create'), validateRequest(createEventBookingSchema), createEventBooking);
router.get('/me', requirePermission('event-booking:read'), getUserEventBookings);
router.get('/', requirePermission('event-booking:read'), validateRequest({ query: eventBookingListQuerySchema }), getEventBookings);
router.get('/:id', requirePermission('event-booking:read'), validateRequest({ params: eventBookingIdSchema }), getEventBookingById);
router.patch('/:id/cancel', requirePermission('event-booking:cancel'), validateRequest({ params: eventBookingIdSchema }), cancelEventBooking);
router.patch('/:id/confirm', requirePermission('event-booking:confirm'), validateRequest({ params: eventBookingIdSchema }), confirmEventBooking);
router.patch('/:id', requirePermission('event-booking:update'), validateRequest({ params: eventBookingIdSchema, body: updateEventBookingSchema }), updateEventBookingPaymentStatus);

export default router;
