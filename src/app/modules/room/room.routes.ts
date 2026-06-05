import { Router } from 'express';
import { validateRequest as v } from '@/app/middleware/zodValidation';
import { uploadRoomImage } from './room.constants';
import {
    createRoomTypeSchema, updateRoomTypeSchema, roomTypeIdParamsSchema,
    amenityIdParamsSchema, createRoomSchema, updateRoomSchema, roomIdParamsSchema, imageIdParamsSchema,
} from './room.validation.js';
import {
    createRoomTypeHandler, getRoomTypesHandler, getRoomTypeByIdHandler, updateRoomTypeHandler,
    deleteRoomTypeHandler, listAmenitiesHandler, addAmenityToRoomTypeHandler, removeAmenityFromRoomTypeHandler,
    createRoomHandler, getRoomsByTypeHandler, getRoomByIdHandler, updateRoomHandler,
    deleteRoomHandler, uploadRoomImageHandler, getRoomImagesHandler, deleteRoomImageHandler,
} from './room.controller.js';

const router: Router = Router();

// ─── RoomType CRUD ──────────────────────────────────────────────────────────
router.post('/room-types', v(createRoomTypeSchema), createRoomTypeHandler);
router.get('/room-types', getRoomTypesHandler);
router.get('/room-types/:id', v(roomTypeIdParamsSchema, 'params'), getRoomTypeByIdHandler);
router.put('/room-types/:id', v(roomTypeIdParamsSchema, 'params'), v(updateRoomTypeSchema), updateRoomTypeHandler);
router.delete('/room-types/:id', v(roomTypeIdParamsSchema, 'params'), deleteRoomTypeHandler);

// ─── RoomType Amenities ────────────────────────────────────────────────────
router.get('/amenities', listAmenitiesHandler);
router.post('/room-types/:id/amenities/:amenityId', v(amenityIdParamsSchema, 'params'), addAmenityToRoomTypeHandler);
router.delete('/room-types/:id/amenities/:amenityId', v(amenityIdParamsSchema, 'params'), removeAmenityFromRoomTypeHandler);

// ─── Room CRUD ─────────────────────────────────────────────────────────────
router.post('/room-types/:id/rooms', v(roomTypeIdParamsSchema, 'params'), v(createRoomSchema), createRoomHandler);
router.get('/room-types/:id/rooms', v(roomTypeIdParamsSchema, 'params'), getRoomsByTypeHandler);

// ─── Individual Room ───────────────────────────────────────────────────────
router.get('/room/:id', v(roomIdParamsSchema, 'params'), getRoomByIdHandler);
router.put('/room/:id', v(roomIdParamsSchema, 'params'), v(updateRoomSchema), updateRoomHandler);
router.delete('/room/:id', v(roomIdParamsSchema, 'params'), deleteRoomHandler);

// ─── Room Images ───────────────────────────────────────────────────────────
router.get('/room/:id/images', v(roomIdParamsSchema, 'params'), getRoomImagesHandler);
router.post('/room/:id/images', v(roomIdParamsSchema, 'params'), uploadRoomImage.single('image'), uploadRoomImageHandler);
router.delete('/room/:id/images/:imageId', v(imageIdParamsSchema, 'params'), deleteRoomImageHandler);

export default router;
