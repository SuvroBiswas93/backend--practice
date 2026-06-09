import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { approveEvent, archiveEvent, createEvent, deleteEvent, getEventBySlug, getEvents, getLiveEvents, publishEvent, updateEvent } from './event.controller';
import { createEventSchema, eventIdSchema, eventListQuerySchema, eventSlugSchema, updateEventSchema } from './event.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', requirePermission('event:create'), validateRequest(createEventSchema), createEvent);
router.get('/', requirePermission('event:read'), validateRequest({ query: eventListQuerySchema }), getEvents);
router.get('/live', requirePermission('event:read'), getLiveEvents);
router.get('/:slug', requirePermission('event:read'), validateRequest({ params: eventSlugSchema }), getEventBySlug);
router.patch('/:id', requirePermission('event:update'), validateRequest({ params: eventIdSchema, body: updateEventSchema }), updateEvent);
router.delete('/:id', requirePermission('event:delete'), validateRequest({ params: eventIdSchema }), deleteEvent);
router.post('/:id/approve', requirePermission('event:approve'), validateRequest({ params: eventIdSchema }), approveEvent);
router.post('/:id/publish', requirePermission('event:publish'), validateRequest({ params: eventIdSchema }), publishEvent);
router.post('/:id/archive', requirePermission('event:archive'), validateRequest({ params: eventIdSchema }), archiveEvent);

export default router;
