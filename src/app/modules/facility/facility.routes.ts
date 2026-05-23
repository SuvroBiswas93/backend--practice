import express, { type Router } from 'express';
import { createFacility, deleteFacility, getFacilities, getFacilityById, updateFacility } from './facility.controller';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createFacilitySchema, facilityIdSchema, facilityListQuerySchema, updateFacilitySchema } from './facility.validation';

const router: Router = express.Router();

router.post('/', validateRequest(createFacilitySchema), createFacility);
router.get('/', validateRequest(facilityListQuerySchema, 'query'), getFacilities);
router.get('/:id', validateRequest(facilityIdSchema, 'params'), getFacilityById);
router.patch('/:id', validateRequest(facilityIdSchema, 'params'), validateRequest(updateFacilitySchema), updateFacility);
router.delete('/:id', validateRequest(facilityIdSchema, 'params'), deleteFacility);

export default router;
