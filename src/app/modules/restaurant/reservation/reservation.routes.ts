import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createReservationSchema, updateReservationSchema, reservationIdParamsSchema, outletIdParamsSchema } from './reservation.validation';
import { createReservationHandler, getReservationsByOutletHandler, getReservationByIdHandler, updateReservationHandler } from './reservation.controller';

const router: Router = express.Router();

router.post('/', validateRequest(createReservationSchema), createReservationHandler);
router.get('/outlet/:outletId', validateRequest({ params: outletIdParamsSchema }), getReservationsByOutletHandler);
router.get('/:id', validateRequest({ params: reservationIdParamsSchema }), getReservationByIdHandler);
router.patch('/:id', validateRequest({ params: reservationIdParamsSchema, body: updateReservationSchema }), updateReservationHandler);

export default router;
