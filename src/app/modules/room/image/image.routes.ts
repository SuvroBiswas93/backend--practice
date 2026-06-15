import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { uploadRoomImage } from '../room.constants';
import { deleteRoomImage, getAllHotelImages, getRoomImages, uploadRoomImage as uploadRoomImageHandler } from './image.controller';
import { imageIdSchema, roomIdSchema } from './image.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('room:read'), getAllHotelImages);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomIdSchema }), getRoomImages);
router.post('/:id', requirePermission('room:create'), validateRequest({ params: roomIdSchema }), uploadRoomImage.single('image'), uploadRoomImageHandler);
router.delete('/:id/:imageId', requirePermission('room:delete'), validateRequest({ params: imageIdSchema }), deleteRoomImage);

export default router;
