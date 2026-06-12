import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { deleteReservation, getReservationById, getReservations, updateReservation, updateReservationStatus } from './reservation.controller';
import { reservationIdSchema, reservationListQuerySchema, updateReservationSchema, updateReservationStatusSchema } from './reservation.validation';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

// GET  /reservations            → list with pagination + filters
router.get('/', requirePermission('reservation:read'),validateRequest({ query: reservationListQuerySchema }), getReservations);

// GET  /reservations/:id        → single reservation with full details
router.get('/:id', validateRequest({ params: reservationIdSchema }), getReservationById);

// PATCH /reservations/:id       → update reservation fields
router.patch('/:id', validateRequest({ params: reservationIdSchema, body: updateReservationSchema }), updateReservation);

// PATCH /reservations/:id/status → change booking status (confirm, check-in, cancel …)
router.patch('/:id/status', validateRequest({ params: reservationIdSchema, body: updateReservationStatusSchema }), updateReservationStatus);

// DELETE /reservations/:id      → soft delete
router.delete('/:id', validateRequest({ params: reservationIdSchema }), deleteReservation);

export default router;
