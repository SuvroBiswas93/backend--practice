import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventType, deleteEventType, getEventTypeById, getEventTypes, updateEventType } from './event-type.controller';
import { createEventTypeSchema, eventTypeIdSchema, eventTypeListQuerySchema, updateEventTypeSchema } from './event-type.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', validateRequest(createEventTypeSchema), createEventType);
router.get('/', validateRequest({ query: eventTypeListQuerySchema }), getEventTypes);
router.get('/:id', validateRequest({ params: eventTypeIdSchema }), getEventTypeById);
router.patch('/:id', validateRequest({ params: eventTypeIdSchema, body: updateEventTypeSchema }), updateEventType);
router.delete('/:id', validateRequest({ params: eventTypeIdSchema }), deleteEventType);

export default router;
