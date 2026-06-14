import { Router } from 'express';
import { validateRequest } from '@/app/middleware';
import { createReservationSchema, reservationIdParamsSchema } from './booking.validation';
import {
    createReservationHandler,
    initReservationPaymentHandler,
    cancelReservationHandler,
} from './booking.controller';

const router: Router = Router();

// guest: create reservation + hold room
router.post('/', validateRequest(createReservationSchema), createReservationHandler);

// guest: get SSLCommerz gateway URL for a pending reservation
router.post('/:id/init', validateRequest({ params: reservationIdParamsSchema }), initReservationPaymentHandler);

// guest: cancel a pending reservation + release hold
router.delete('/:id', validateRequest({ params: reservationIdParamsSchema }), cancelReservationHandler);

export default router;
