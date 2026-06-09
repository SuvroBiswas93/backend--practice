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

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', validateRequest(createEventHallSchema), createEventHall);
router.get('/', validateRequest({ query: eventHallListQuerySchema }), getEventHalls);
router.get('/:id/availability', validateRequest({ params: eventHallIdSchema, query: eventHallAvailabilityQuerySchema }), getEventHallAvailability);
router.get('/:slug', validateRequest({ params: eventHallSlugSchema, query: eventHallSlugQuerySchema }), getEventHallBySlug);
router.get('/:id', validateRequest({ params: eventHallIdSchema }), getEventHallById);
router.patch('/:id', validateRequest({ params: eventHallIdSchema, body: updateEventHallSchema }), updateEventHall);
router.delete('/:id', validateRequest({ params: eventHallIdSchema }), deleteEventHall);

export default router;
