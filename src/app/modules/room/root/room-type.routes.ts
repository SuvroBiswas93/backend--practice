import { requirePermission } from '@/app/middleware';
import { validateRequest } from '@/app/middleware/zodValidation';
import { Router } from 'express';
import { createRoomTypeHandler, deleteRoomTypeHandler, getRoomTypeByIdHandler, getRoomTypesHandler, updateRoomTypeHandler } from './room-type.controller';
import { createRoomTypeSchema, roomTypeIdParamsSchema, updateRoomTypeSchema } from './room-type.validation';

const router: Router = Router();

router.post('/room-types', requirePermission('room:create'), validateRequest(createRoomTypeSchema), createRoomTypeHandler);
router.get('/room-types', requirePermission('room:read'), getRoomTypesHandler);
router.get('/room-types/:id', requirePermission('room:read'), validateRequest({ params: roomTypeIdParamsSchema }), getRoomTypeByIdHandler);
router.put('/room-types/:id', requirePermission('room:update'), validateRequest({ params: roomTypeIdParamsSchema }), validateRequest(updateRoomTypeSchema), updateRoomTypeHandler);
router.delete('/room-types/:id', requirePermission('room:delete'), validateRequest({ params: roomTypeIdParamsSchema }), deleteRoomTypeHandler);

export default router;
