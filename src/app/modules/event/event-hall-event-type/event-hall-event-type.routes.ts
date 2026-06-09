import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallEventType, deleteEventHallEventType, getEventHallEventType, getEventHallEventTypes } from './event-hall-event-type.controller';
import { createEventHallEventTypeSchema, eventHallEventTypeIdSchema, eventHallEventTypeListQuerySchema } from './event-hall-event-type.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', validateRequest({ query: eventHallEventTypeListQuerySchema }), getEventHallEventTypes);
router.get('/:hallId/:typeId', validateRequest({ params: eventHallEventTypeIdSchema }), getEventHallEventType);
router.post('/', validateRequest(createEventHallEventTypeSchema), createEventHallEventType);
router.delete('/:hallId/:typeId', validateRequest({ params: eventHallEventTypeIdSchema }), deleteEventHallEventType);

export default router;
