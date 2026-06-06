import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createRoomTypeSchema, updateRoomTypeSchema, roomTypeIdParamsSchema,
} from './room-type.validation';
import {
    createRoomTypeHandler, getRoomTypesHandler, getRoomTypeByIdHandler, updateRoomTypeHandler,
    deleteRoomTypeHandler,
} from './room-type.controller';

const router: Router = Router();

router.post('/room-types', validateRequest(createRoomTypeSchema), createRoomTypeHandler);
router.get('/room-types', getRoomTypesHandler);
router.get('/room-types/:id', validateRequest({ params: roomTypeIdParamsSchema }), getRoomTypeByIdHandler);
router.put('/room-types/:id', validateRequest({ params: roomTypeIdParamsSchema }), validateRequest(updateRoomTypeSchema), updateRoomTypeHandler);
router.delete('/room-types/:id', validateRequest({ params: roomTypeIdParamsSchema }), deleteRoomTypeHandler);

export default router;
