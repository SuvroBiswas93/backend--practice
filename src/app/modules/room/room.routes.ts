import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { uploadRoomPhoto } from './room.constants';
import {
    createRoomSchema,
    updateRoomSchema,
    roomIdParamsSchema,
    toggleRoomStatusSchema,
    reorderPhotosSchema,
    photoIdParamsSchema,
} from './room.validation.js';
import {
    createRoomHandler,
    getAllRoomsHandler,
    getRoomByIdHandler,
    updateRoomHandler,
    toggleRoomStatusHandler,
    deleteRoomHandler,
    uploadRoomPhotoHandler,
    reorderRoomPhotosHandler,
    deleteRoomPhotoHandler,
    getRoomPhotosHandler,
} from './room.controller.js';

const router: Router = Router();

router.post('/', validateRequest(createRoomSchema), createRoomHandler);

router.get('/', getAllRoomsHandler);

router.get('/:id', validateRequest(roomIdParamsSchema, 'params'), getRoomByIdHandler);

router.put(
    '/:id',
    validateRequest(roomIdParamsSchema, 'params'),
    validateRequest(updateRoomSchema),
    updateRoomHandler,
);

router.patch(
    '/:id/status',
    validateRequest(roomIdParamsSchema, 'params'),
    validateRequest(toggleRoomStatusSchema),
    toggleRoomStatusHandler,
);

router.delete(
    '/:id',
    validateRequest(roomIdParamsSchema, 'params'),
    deleteRoomHandler,
);

router.get(
    '/:id/photos',
    validateRequest(roomIdParamsSchema, 'params'),
    getRoomPhotosHandler,
);

router.post(
    '/:id/photos/upload',
    validateRequest(roomIdParamsSchema, 'params'),
    uploadRoomPhoto.single('photo'),
    uploadRoomPhotoHandler,
);

router.put(
    '/:id/photos/reorder',
    validateRequest(roomIdParamsSchema, 'params'),
    validateRequest(reorderPhotosSchema),
    reorderRoomPhotosHandler,
);

router.delete(
    '/:id/photos/:photoId',
    validateRequest(photoIdParamsSchema, 'params'),
    deleteRoomPhotoHandler,
);

export default router;
