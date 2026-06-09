import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createReservationService, deleteReservationService, getReservationServiceById, getReservationServices, updateReservationService } from './reservation-service.controller';
import { createReservationServiceSchema, reservationServiceIdSchema, reservationServiceListQuerySchema, updateReservationServiceSchema } from './reservation-service.validation';

const router: Router = express.Router();

// GET  /reservation-services            → list with pagination + filters
router.get('/', validateRequest({ query: reservationServiceListQuerySchema }), getReservationServices);

// GET  /reservation-services/:id        → single reservation service with full details
router.get('/:id', validateRequest({ params: reservationServiceIdSchema }), getReservationServiceById);

// POST /reservation-services             → create new reservation service
router.post('/', validateRequest({ body: createReservationServiceSchema }), createReservationService);

// PATCH /reservation-services/:id         → update reservation service fields
router.patch('/:id', validateRequest({ params: reservationServiceIdSchema, body: updateReservationServiceSchema }), updateReservationService);

// DELETE /reservation-services/:id       → delete reservation service
router.delete('/:id', validateRequest({ params: reservationServiceIdSchema }), deleteReservationService);

export default router;
