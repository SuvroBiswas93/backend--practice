import express, { type Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createReservationSchema,
    updateReservationSchema,
    reservationIdParamsSchema,
    outletIdParamsSchema,
} from './reservation.validation';
import {
    createReservationHandler,
    getReservationsByOutletHandler,
    getReservationByIdHandler,
    updateReservationHandler,
} from './reservation.controller';

const router: Router = express.Router();

router.post('/', validateRequest(createReservationSchema), createReservationHandler);
router.get('/outlet/:outletId', validateRequest(outletIdParamsSchema, 'params'), getReservationsByOutletHandler);
router.get('/:id', validateRequest(reservationIdParamsSchema, 'params'), getReservationByIdHandler);
router.patch('/:id', validateRequest(reservationIdParamsSchema, 'params'), validateRequest(updateReservationSchema), updateReservationHandler);

export default router;
