import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { uploadRoomImage } from '../room.constants';
import { deleteRoomImage, getAllHotelImages, getRoomImages, updateRoomImage, uploadRoomImage as uploadRoomImageHandler } from './image.controller';
import { imageIdSchema, roomIdSchema, updateImageSchema } from './image.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('room:read'), getAllHotelImages);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomIdSchema }), getRoomImages);
router.post('/:id', requirePermission('room:create'), validateRequest({ params: roomIdSchema }), uploadRoomImage.single('image'), uploadRoomImageHandler);
router.patch(
    '/:id/:imageId',
    requirePermission('room:update'),
    uploadRoomImage.single('image'),
    validateRequest({ params: imageIdSchema, body: updateImageSchema }),
    updateRoomImage,
);
router.delete('/:id/:imageId', requirePermission('room:delete'), validateRequest({ params: imageIdSchema }), deleteRoomImage);

export default router;
