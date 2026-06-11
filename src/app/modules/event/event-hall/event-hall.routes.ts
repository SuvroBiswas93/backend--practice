import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHall, deleteEventHall, getEventHallAvailability, getEventHallById, getEventHallBySlug, getEventHalls, updateEventHall } from './event-hall.controller';
import {
    createEventHallSchema,
    eventHallAvailabilityQuerySchema,
    eventHallIdSchema,
    eventHallListQuerySchema,
    eventHallSlugQuerySchema,
    eventHallSlugSchema,
    updateEventHallSchema,
} from './event-hall.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.post('/', requirePermission('event:create'), validateRequest(createEventHallSchema), createEventHall);
router.get('/', requirePermission('event:read'), validateRequest({ query: eventHallListQuerySchema }), getEventHalls);
router.get('/:id/availability', requirePermission('event:read'), validateRequest({ params: eventHallIdSchema, query: eventHallAvailabilityQuerySchema }), getEventHallAvailability);
router.get('/:slug', requirePermission('event:read'), validateRequest({ params: eventHallSlugSchema, query: eventHallSlugQuerySchema }), getEventHallBySlug);
router.get('/:id', requirePermission('event:read'), validateRequest({ params: eventHallIdSchema }), getEventHallById);
router.patch('/:id', requirePermission('event:update'), validateRequest({ params: eventHallIdSchema, body: updateEventHallSchema }), updateEventHall);
router.delete('/:id', requirePermission('event:delete'), validateRequest({ params: eventHallIdSchema }), deleteEventHall);

export default router;
