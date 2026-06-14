import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import {
    cancelRoomBooking,
    confirmRoomBooking,
    createRoomBooking,
    getRoomBookingById,
    getRoomBookings,
    updateRoomBookingPaymentStatus,
} from './booking.controller';
import { createRoomBookingSchema, roomBookingIdSchema, roomBookingListQuerySchema, updateRoomBookingSchema } from './booking.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.post('/', requirePermission('room:create'), validateRequest(createRoomBookingSchema), createRoomBooking);
router.get('/', requirePermission('room:read'), validateRequest({ query: roomBookingListQuerySchema }), getRoomBookings);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomBookingIdSchema }), getRoomBookingById);
router.patch('/:id/cancel', requirePermission('room:update'), validateRequest({ params: roomBookingIdSchema }), cancelRoomBooking);
router.patch('/:id/confirm', requirePermission('room:update'), validateRequest({ params: roomBookingIdSchema }), confirmRoomBooking);
router.patch('/:id', requirePermission('room:update'), validateRequest({ params: roomBookingIdSchema, body: updateRoomBookingSchema }), updateRoomBookingPaymentStatus);

export default router;
