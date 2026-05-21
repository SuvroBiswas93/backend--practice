import express, { type Router } from 'express';
import {
    createEventHall,
    deleteEventHall,
    getEventHallAvailability,
    getEventHallBySlug,
    getEventHalls,
    updateEventHall,
} from './event-hall.controller';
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

const router: Router = express.Router();

router.post('/', validateRequest(createEventHallSchema), createEventHall);
router.get('/', validateRequest(eventHallListQuerySchema, 'query'), getEventHalls);
router.get(
    '/:id/availability',
    validateRequest(eventHallIdSchema, 'params'),
    validateRequest(eventHallAvailabilityQuerySchema, 'query'),
    getEventHallAvailability,
);
router.get(
    '/:slug',
    validateRequest(eventHallSlugSchema, 'params'),
    validateRequest(eventHallSlugQuerySchema, 'query'),
    getEventHallBySlug,
);
router.patch(
    '/:id',
    validateRequest(eventHallIdSchema, 'params'),
    validateRequest(updateEventHallSchema),
    updateEventHall,
);
router.delete('/:id', validateRequest(eventHallIdSchema, 'params'), deleteEventHall);

export default router;
