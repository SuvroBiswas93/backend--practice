import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { approveEvent, archiveEvent, createEvent, deleteEvent, getEventBySlug, getEvents, getLiveEvents, publishEvent, updateEvent } from './event.controller';
import { createEventSchema, eventIdSchema, eventListQuerySchema, eventSlugSchema, updateEventSchema } from './event.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', validateRequest(createEventSchema), createEvent);
router.get('/', validateRequest({ query: eventListQuerySchema }), getEvents);
router.get('/live', getLiveEvents);
router.get('/:slug', validateRequest({ params: eventSlugSchema }), getEventBySlug);
router.patch('/:id', validateRequest({ params: eventIdSchema, body: updateEventSchema }), updateEvent);
router.delete('/:id', validateRequest({ params: eventIdSchema }), deleteEvent);
router.post('/:id/approve', validateRequest({ params: eventIdSchema }), approveEvent);
router.post('/:id/publish', validateRequest({ params: eventIdSchema }), publishEvent);
router.post('/:id/archive', validateRequest({ params: eventIdSchema }), archiveEvent);

export default router;
