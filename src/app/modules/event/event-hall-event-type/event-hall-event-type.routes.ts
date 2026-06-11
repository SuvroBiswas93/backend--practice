import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallEventType, deleteEventHallEventType, getEventHallEventType, getEventHallEventTypes } from './event-hall-event-type.controller';
import { createEventHallEventTypeSchema, eventHallEventTypeIdSchema, eventHallEventTypeListQuerySchema } from './event-hall-event-type.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event-hall-event-type:read'), validateRequest({ query: eventHallEventTypeListQuerySchema }), getEventHallEventTypes);
router.get('/:hallId/:typeId', requirePermission('event-hall-event-type:read'), validateRequest({ params: eventHallEventTypeIdSchema }), getEventHallEventType);
router.post('/', requirePermission('event-hall-event-type:create'), validateRequest(createEventHallEventTypeSchema), createEventHallEventType);
router.delete('/:hallId/:typeId', requirePermission('event-hall-event-type:delete'), validateRequest({ params: eventHallEventTypeIdSchema }), deleteEventHallEventType);

export default router;
