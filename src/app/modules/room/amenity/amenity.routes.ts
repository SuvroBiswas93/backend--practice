import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { addAmenityToRoomType, getAmenityById, listAmenities, removeAmenityFromRoomType, updateAmenityForRoomType } from './amenity.controller';
import { amenityGetSchema, amenityIdSchema, amenityQuerySchema, updateAmenitySchema } from './amenity.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/amenities', requirePermission('room:read'), validateRequest({ query: amenityQuerySchema }), listAmenities);
router.get('/amenities/:amenityId', requirePermission('room:read'), validateRequest({ params: amenityGetSchema }), getAmenityById);
router.post('/:id/amenities/:amenityId', requirePermission('room:create'), validateRequest({ params: amenityIdSchema }), addAmenityToRoomType);
router.patch('/:id/amenities/:amenityId', requirePermission('room:update'), validateRequest({ params: amenityIdSchema, body: updateAmenitySchema }), updateAmenityForRoomType);
router.delete('/:id/amenities/:amenityId', requirePermission('room:delete'), validateRequest({ params: amenityIdSchema }), removeAmenityFromRoomType);

export default router;
