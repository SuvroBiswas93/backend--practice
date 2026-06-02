import express, { type Router } from 'express';
import { approveEvent, archiveEvent, createEvent, deleteEvent, getEventBySlug, getEvents, getLiveEvents, publishEvent, updateEvent } from './event.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createEventSchema, eventIdSchema, eventListQuerySchema, eventSlugSchema, updateEventSchema } from './event.validation';

const router: Router = express.Router();

router.post('/', validateRequest(createEventSchema), createEvent);
router.get('/', validateRequest(eventListQuerySchema, 'query'), getEvents);
router.get('/live', getLiveEvents);
router.get('/:slug', validateRequest(eventSlugSchema, 'params'), getEventBySlug);
router.patch('/:id', validateRequest(eventIdSchema, 'params'), validateRequest(updateEventSchema), updateEvent);
router.delete('/:id', validateRequest(eventIdSchema, 'params'), deleteEvent);
router.post('/:id/approve', validateRequest(eventIdSchema, 'params'), approveEvent);
router.post('/:id/publish', validateRequest(eventIdSchema, 'params'), publishEvent);
router.post('/:id/archive', validateRequest(eventIdSchema, 'params'), archiveEvent);

export default router;
