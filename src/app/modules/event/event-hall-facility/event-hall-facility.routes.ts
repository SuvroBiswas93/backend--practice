import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallFacility, deleteEventHallFacility, getEventHallFacilities, getEventHallFacility } from './event-hall-facility.controller';
import { createEventHallFacilitySchema, eventHallFacilityIdSchema, eventHallFacilityListQuerySchema } from './event-hall-facility.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event-hall-facility:read'), validateRequest({ query: eventHallFacilityListQuerySchema }), getEventHallFacilities);
router.get('/:hallId/:facilityId', requirePermission('event-hall-facility:read'), validateRequest({ params: eventHallFacilityIdSchema }), getEventHallFacility);
router.post('/', requirePermission('event-hall-facility:create'), validateRequest(createEventHallFacilitySchema), createEventHallFacility);
router.delete('/:hallId/:facilityId', requirePermission('event-hall-facility:delete'), validateRequest({ params: eventHallFacilityIdSchema }), deleteEventHallFacility);

export default router;
