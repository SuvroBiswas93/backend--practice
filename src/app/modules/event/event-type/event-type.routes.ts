import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventType, deleteEventType, getEventTypeById, getEventTypes, updateEventType } from './event-type.controller';
import { createEventTypeSchema, eventTypeIdSchema, eventTypeListQuerySchema, updateEventTypeSchema } from './event-type.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', requirePermission('event:create'), validateRequest(createEventTypeSchema), createEventType);
router.get('/', requirePermission('event:read'), validateRequest({ query: eventTypeListQuerySchema }), getEventTypes);
router.get('/:id', requirePermission('event:read'), validateRequest({ params: eventTypeIdSchema }), getEventTypeById);
router.patch('/:id', requirePermission('event:update'), validateRequest({ params: eventTypeIdSchema, body: updateEventTypeSchema }), updateEventType);
router.delete('/:id', requirePermission('event:delete'), validateRequest({ params: eventTypeIdSchema }), deleteEventType);

export default router;
