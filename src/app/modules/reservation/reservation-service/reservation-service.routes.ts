import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createReservationService, deleteReservationService, getReservationServiceById, getReservationServices, updateReservationService } from './reservation-service.controller';
import { createReservationServiceSchema, reservationServiceIdSchema, reservationServiceListQuerySchema, updateReservationServiceSchema } from './reservation-service.validation';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('reservation:read'), validateRequest({ query: reservationServiceListQuerySchema }), getReservationServices);
router.get('/:id', requirePermission('reservation:read'), validateRequest({ params: reservationServiceIdSchema }), getReservationServiceById);
router.post('/', requirePermission('reservation:create'), validateRequest({ body: createReservationServiceSchema }), createReservationService);
router.patch('/:id', requirePermission('reservation:update'), validateRequest({ params: reservationServiceIdSchema, body: updateReservationServiceSchema }), updateReservationService);
router.delete('/:id', requirePermission('reservation:delete'), validateRequest({ params: reservationServiceIdSchema }), deleteReservationService);

export default router;
