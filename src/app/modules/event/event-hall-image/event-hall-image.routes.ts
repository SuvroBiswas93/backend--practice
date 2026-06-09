import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallImage, deleteEventHallImage, getEventHallImageById, getEventHallImages, updateEventHallImage } from './event-hall-image.controller';
import { createEventHallImageSchema, eventHallImageIdSchema, eventHallImageListQuerySchema, updateEventHallImageSchema } from './event-hall-image.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', validateRequest({ query: eventHallImageListQuerySchema }), getEventHallImages);
router.get('/:id', validateRequest({ params: eventHallImageIdSchema }), getEventHallImageById);
router.post('/', validateRequest(createEventHallImageSchema), createEventHallImage);
router.patch('/:id', validateRequest({ params: eventHallImageIdSchema, body: updateEventHallImageSchema }), updateEventHallImage);
router.delete('/:id', validateRequest({ params: eventHallImageIdSchema }), deleteEventHallImage);

export default router;
