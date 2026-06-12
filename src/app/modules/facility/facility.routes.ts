import express, { type Router } from 'express';
import { createFacility, deleteFacility, getFacilities, getFacilityById, updateFacility } from './facility.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createFacilitySchema, facilityIdSchema, facilityListQuerySchema, updateFacilitySchema } from './facility.validation';

import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();

router.use(enforceHotelScope);

router.post('/', validateRequest(createFacilitySchema), createFacility);
router.get('/', validateRequest({ query: facilityListQuerySchema }), getFacilities);
router.get('/:id', validateRequest({ params: facilityIdSchema }), getFacilityById);
router.patch('/:id', validateRequest({ params: facilityIdSchema, body: updateFacilitySchema }), updateFacility);
router.delete('/:id', validateRequest({ params: facilityIdSchema }), deleteFacility);

export default router;
