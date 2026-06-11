import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import {
    createEventHallAvailability,
    deleteEventHallAvailability,
    getEventHallAvailabilityById,
    getEventHallAvailabilities,
    updateEventHallAvailability,
} from './event-hall-availability.controller';
import {
    createEventHallAvailabilitySchema,
    eventHallAvailabilityIdSchema,
    eventHallAvailabilityListQuerySchema,
    updateEventHallAvailabilitySchema,
} from './event-hall-availability.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event-hall-availability:read'), validateRequest({ query: eventHallAvailabilityListQuerySchema }), getEventHallAvailabilities);
router.get('/:id', requirePermission('event-hall-availability:read'), validateRequest({ params: eventHallAvailabilityIdSchema }), getEventHallAvailabilityById);
router.post('/', requirePermission('event-hall-availability:create'), validateRequest(createEventHallAvailabilitySchema), createEventHallAvailability);
router.patch(
    '/:id',
    requirePermission('event-hall-availability:update'),
    validateRequest({ params: eventHallAvailabilityIdSchema, body: updateEventHallAvailabilitySchema }),
    updateEventHallAvailability,
);
router.delete('/:id', requirePermission('event-hall-availability:delete'), validateRequest({ params: eventHallAvailabilityIdSchema }), deleteEventHallAvailability);

export default router;
