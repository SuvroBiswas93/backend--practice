import express, { type Router } from 'express';
import { createEventHall, deleteEventHall, getEventHallAvailability, getEventHallBySlug, getEventHalls, getEventHallById, updateEventHall } from './event-hall.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallIdSchema,
    eventHallListQuerySchema,
    eventHallSlugQuerySchema,
    eventHallSlugSchema,
    updateEventHallSchema,
} from './event-hall.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', requirePermission('event-hall:create'), validateRequest(createEventHallSchema), createEventHall);
router.get('/', requirePermission('event-hall:read'), validateRequest({ query: eventHallListQuerySchema }), getEventHalls);
router.get(
    '/:id/availability',
    requirePermission('event-hall:read'),
    validateRequest({ params: eventHallIdSchema, query: eventHallAvailabilityQuerySchema }),
    getEventHallAvailability,
);
router.get('/:slug', requirePermission('event-hall:read'), validateRequest({ params: eventHallSlugSchema, query: eventHallSlugQuerySchema }), getEventHallBySlug);
router.get('/:id', requirePermission('event-hall:read'), validateRequest({ params: eventHallIdSchema }), getEventHallById);
router.patch('/:id', requirePermission('event-hall:update'), validateRequest({ params: eventHallIdSchema, body: updateEventHallSchema }), updateEventHall);
router.delete('/:id', requirePermission('event-hall:delete'), validateRequest({ params: eventHallIdSchema }), deleteEventHall);

export default router;
