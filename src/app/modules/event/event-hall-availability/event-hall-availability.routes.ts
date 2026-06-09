import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallAvailability, deleteEventHallAvailability, getEventHallAvailabilityById, getEventHallAvailabilities, updateEventHallAvailability } from './event-hall-availability.controller';
import { createEventHallAvailabilitySchema, eventHallAvailabilityIdSchema, eventHallAvailabilityListQuerySchema, updateEventHallAvailabilitySchema } from './event-hall-availability.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', validateRequest({ query: eventHallAvailabilityListQuerySchema }), getEventHallAvailabilities);
router.get('/:id', validateRequest({ params: eventHallAvailabilityIdSchema }), getEventHallAvailabilityById);
router.post('/', validateRequest(createEventHallAvailabilitySchema), createEventHallAvailability);
router.patch('/:id', validateRequest({ params: eventHallAvailabilityIdSchema, body: updateEventHallAvailabilitySchema }), updateEventHallAvailability);
router.delete('/:id', validateRequest({ params: eventHallAvailabilityIdSchema }), deleteEventHallAvailability);

export default router;
