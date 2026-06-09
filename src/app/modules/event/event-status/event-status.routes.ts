import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventStatus, deleteEventStatus, getEventStatusById, getEventStatuses, updateEventStatus } from './event-status.controller';
import { createEventStatusSchema, eventStatusIdSchema, eventStatusListQuerySchema, updateEventStatusSchema } from './event-status.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', validateRequest(createEventStatusSchema), createEventStatus);
router.get('/', validateRequest({ query: eventStatusListQuerySchema }), getEventStatuses);
router.get('/:id', validateRequest({ params: eventStatusIdSchema }), getEventStatusById);
router.patch('/:id', validateRequest({ params: eventStatusIdSchema, body: updateEventStatusSchema }), updateEventStatus);
router.delete('/:id', validateRequest({ params: eventStatusIdSchema }), deleteEventStatus);

export default router;
