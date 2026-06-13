import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createFacility, deleteFacility, getFacilities, getFacilityById, updateFacility } from './facility.controller';
import { createFacilitySchema, facilityIdSchema, facilityListQuerySchema, updateFacilitySchema } from './facility.validation';
import { requirePermission } from '@/app/middleware';
import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();
router.use(enforceHotelScope);
router.post('/', requirePermission('facility:create'), validateRequest(createFacilitySchema), createFacility);
router.get('/', requirePermission('facility:read'), validateRequest({ query: facilityListQuerySchema }), getFacilities);
router.get('/:id', requirePermission('facility:read'), validateRequest({ params: facilityIdSchema }), getFacilityById);
router.patch('/:id', requirePermission('facility:update'), validateRequest({ params: facilityIdSchema, body: updateFacilitySchema }), updateFacility);
router.delete('/:id', requirePermission('facility:delete'), validateRequest({ params: facilityIdSchema }), deleteFacility);

export default router;
