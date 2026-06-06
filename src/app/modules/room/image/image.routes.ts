import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { uploadRoomImage } from '@modules/room/room.constants';
import { imageIdParamsSchema } from './image.validation';
import { roomIdParamsSchema } from '@modules/room/room-unit/room-unit.validation';
import {
    uploadRoomImageHandler, getRoomImagesHandler, deleteRoomImageHandler,
} from './image.controller';

const router: Router = Router();

router.get('/room/:id/images', validateRequest({ params: roomIdParamsSchema }), getRoomImagesHandler);
router.post('/room/:id/images', validateRequest({ params: roomIdParamsSchema }), uploadRoomImage.single('image'), uploadRoomImageHandler);
router.delete('/room/:id/images/:imageId', validateRequest({ params: imageIdParamsSchema }), deleteRoomImageHandler);

export default router;
