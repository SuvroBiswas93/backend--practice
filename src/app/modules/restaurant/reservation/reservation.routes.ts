import express, { type Router } from 'express';
import { requirePermission, validateRequest } from '@/app/middleware';
import { createReservationSchema, updateReservationSchema, reservationIdParamsSchema } from './reservation.validation';
import { createReservationHandler, getReservationsHandler, getReservationByIdHandler, updateReservationHandler, deleteReservationHandler } from './reservation.controller';

const router: Router = express.Router();

router.post('/', requirePermission('reservation:create'), validateRequest(createReservationSchema), createReservationHandler);
router.get('/', requirePermission('reservation:read'), getReservationsHandler);
router.get('/:id', requirePermission('reservation:read'), validateRequest({ params: reservationIdParamsSchema }), getReservationByIdHandler);
router.patch('/:id', requirePermission('reservation:update'), validateRequest({ params: reservationIdParamsSchema, body: updateReservationSchema }), updateReservationHandler);
router.delete('/:id', requirePermission('reservation:delete'), validateRequest({ params: reservationIdParamsSchema }), deleteReservationHandler);

export default router;
