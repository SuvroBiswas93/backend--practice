import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallFacility, deleteEventHallFacility, getEventHallFacilities, getEventHallFacility } from './event-hall-facility.controller';
import { createEventHallFacilitySchema, eventHallFacilityIdSchema, eventHallFacilityListQuerySchema } from './event-hall-facility.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('event:read'), validateRequest({ query: eventHallFacilityListQuerySchema }), getEventHallFacilities);
router.get('/:hallId/:facilityId', requirePermission('event:read'), validateRequest({ params: eventHallFacilityIdSchema }), getEventHallFacility);
router.post('/', requirePermission('event:create'), validateRequest(createEventHallFacilitySchema), createEventHallFacility);
router.delete('/:hallId/:facilityId', requirePermission('event:delete'), validateRequest({ params: eventHallFacilityIdSchema }), deleteEventHallFacility);

export default router;
