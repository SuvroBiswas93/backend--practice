import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { amenityIdParamsSchema } from './amenity.validation';
import { listAmenitiesHandler, addAmenityToRoomTypeHandler, removeAmenityFromRoomTypeHandler } from './amenity.controller';

const router: Router = Router();

router.get('/amenities', listAmenitiesHandler);
router.post('/room-types/:id/amenities/:amenityId', validateRequest({ params: amenityIdParamsSchema }), addAmenityToRoomTypeHandler);
router.delete('/room-types/:id/amenities/:amenityId', validateRequest({ params: amenityIdParamsSchema }), removeAmenityFromRoomTypeHandler);

export default router;
