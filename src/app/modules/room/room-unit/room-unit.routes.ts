import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { roomTypeIdParamsSchema } from '@modules/room/root/room-type.validation';
import { createRoomSchema, updateRoomSchema, roomIdParamsSchema } from './room-unit.validation';
import {
    createRoomHandler, getRoomsByTypeHandler, getRoomByIdHandler, updateRoomHandler,
    deleteRoomHandler,
} from './room-unit.controller';

const router: Router = Router();

router.post('/room-types/:id/rooms', validateRequest({ params: roomTypeIdParamsSchema }), validateRequest(createRoomSchema), createRoomHandler);
router.get('/room-types/:id/rooms', validateRequest({ params: roomTypeIdParamsSchema }), getRoomsByTypeHandler);

router.get('/room/:id', validateRequest({ params: roomIdParamsSchema }), getRoomByIdHandler);
router.put('/room/:id', validateRequest({ params: roomIdParamsSchema }), validateRequest(updateRoomSchema), updateRoomHandler);
router.delete('/room/:id', validateRequest({ params: roomIdParamsSchema }), deleteRoomHandler);

export default router;
