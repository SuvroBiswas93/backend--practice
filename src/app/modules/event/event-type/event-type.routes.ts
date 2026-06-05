import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventType, deleteEventType, getEventTypeById, getEventTypes, updateEventType } from './event-type.controller';
import { createEventTypeSchema, eventTypeIdSchema, eventTypeListQuerySchema, updateEventTypeSchema } from './event-type.validation';
import { authenticate } from '@/app/middleware/authenticate';

const router: Router = express.Router();

router.post('/', authenticate, validateRequest(createEventTypeSchema), createEventType);
router.get('/', authenticate, validateRequest({ query: eventTypeListQuerySchema }), getEventTypes);
router.get('/:id', authenticate, validateRequest({ params: eventTypeIdSchema }), getEventTypeById);
router.patch('/:id', authenticate, validateRequest({ params: eventTypeIdSchema, body: updateEventTypeSchema }), updateEventType);
router.delete('/:id', authenticate, validateRequest({ params: eventTypeIdSchema }), deleteEventType);

export default router;
