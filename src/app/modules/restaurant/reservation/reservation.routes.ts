import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createReservationSchema, updateReservationSchema, reservationIdParamsSchema } from './reservation.validation';
import { createReservationHandler, getReservationsHandler, getReservationByIdHandler, updateReservationHandler, deleteReservationHandler } from './reservation.controller';

const router: Router = express.Router();

router.post('/', validateRequest(createReservationSchema), createReservationHandler);
router.get('/', getReservationsHandler);
router.get('/:id', validateRequest({ params: reservationIdParamsSchema }), getReservationByIdHandler);
router.patch('/:id', validateRequest({ params: reservationIdParamsSchema, body: updateReservationSchema }), updateReservationHandler);
router.delete('/:id', validateRequest({ params: reservationIdParamsSchema }), deleteReservationHandler);

export default router;

