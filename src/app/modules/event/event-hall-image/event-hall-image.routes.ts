import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallImage, deleteEventHallImage, getEventHallImageById, getEventHallImages, updateEventHallImage } from './event-hall-image.controller';
import { createEventHallImageSchema, eventHallImageIdSchema, eventHallImageListQuerySchema, updateEventHallImageSchema } from './event-hall-image.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event:read'), validateRequest({ query: eventHallImageListQuerySchema }), getEventHallImages);
router.get('/:id', requirePermission('event:read'), validateRequest({ params: eventHallImageIdSchema }), getEventHallImageById);
router.post('/', requirePermission('event:create'), validateRequest(createEventHallImageSchema), createEventHallImage);
router.patch('/:id', requirePermission('event:update'), validateRequest({ params: eventHallImageIdSchema, body: updateEventHallImageSchema }), updateEventHallImage);
router.delete('/:id', requirePermission('event:delete'), validateRequest({ params: eventHallImageIdSchema }), deleteEventHallImage);

export default router;
