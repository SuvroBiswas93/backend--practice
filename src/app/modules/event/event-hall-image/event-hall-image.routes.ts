import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallImage, deleteEventHallImage, getEventHallImageById, getEventHallImages, updateEventHallImage } from './event-hall-image.controller';
import { createEventHallImageSchema, eventHallImageIdSchema, eventHallImageListQuerySchema, updateEventHallImageSchema } from './event-hall-image.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event-hall-image:read'), validateRequest({ query: eventHallImageListQuerySchema }), getEventHallImages);
router.get('/:id', requirePermission('event-hall-image:read'), validateRequest({ params: eventHallImageIdSchema }), getEventHallImageById);
router.post('/', requirePermission('event-hall-image:create'), validateRequest(createEventHallImageSchema), createEventHallImage);
router.patch('/:id', requirePermission('event-hall-image:update'), validateRequest({ params: eventHallImageIdSchema, body: updateEventHallImageSchema }), updateEventHallImage);
router.delete('/:id', requirePermission('event-hall-image:delete'), validateRequest({ params: eventHallImageIdSchema }), deleteEventHallImage);

export default router;
