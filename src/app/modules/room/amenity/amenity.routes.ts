import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { addAmenityToRoomType, listAmenities, removeAmenityFromRoomType } from './amenity.controller';
import { amenityIdSchema, amenityQuerySchema } from './amenity.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('room:read'), validateRequest({ query: amenityQuerySchema }), listAmenities);
router.post('/:id/amenities/:amenityId', requirePermission('room:create'), validateRequest({ params: amenityIdSchema }), addAmenityToRoomType);
router.delete('/:id/amenities/:amenityId', requirePermission('room:delete'), validateRequest({ params: amenityIdSchema }), removeAmenityFromRoomType);

export default router;
