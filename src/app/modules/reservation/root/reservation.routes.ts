import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { deleteReservation, getReservationById, getReservations, updateReservation, updateReservationStatus } from './reservation.controller';
import { reservationIdSchema, reservationListQuerySchema, updateReservationSchema, updateReservationStatusSchema } from './reservation.validation';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('reservation:read'), validateRequest({ query: reservationListQuerySchema }), getReservations);
router.get('/:id', requirePermission('reservation:read'), validateRequest({ params: reservationIdSchema }), getReservationById);
router.patch('/:id', requirePermission('reservation:update'), validateRequest({ params: reservationIdSchema, body: updateReservationSchema }), updateReservation);
router.patch('/:id/status', requirePermission('reservation:update'), validateRequest({ params: reservationIdSchema, body: updateReservationStatusSchema }), updateReservationStatus);
router.delete('/:id', requirePermission('reservation:delete'), validateRequest({ params: reservationIdSchema }), deleteReservation);

export default router;
