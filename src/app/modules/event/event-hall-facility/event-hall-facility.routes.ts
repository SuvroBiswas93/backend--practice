import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallFacility, deleteEventHallFacility, getEventHallFacilities, getEventHallFacility } from './event-hall-facility.controller';
import { createEventHallFacilitySchema, eventHallFacilityIdSchema, eventHallFacilityListQuerySchema } from './event-hall-facility.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', validateRequest({ query: eventHallFacilityListQuerySchema }), getEventHallFacilities);
router.get('/:hallId/:facilityId', validateRequest({ params: eventHallFacilityIdSchema }), getEventHallFacility);
router.post('/', validateRequest(createEventHallFacilitySchema), createEventHallFacility);
router.delete('/:hallId/:facilityId', validateRequest({ params: eventHallFacilityIdSchema }), deleteEventHallFacility);

export default router;
