import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createRoomType, deleteRoomType, getRoomTypeById, getRoomTypes, updateRoomType } from './room-type.controller';
import { createRoomTypeSchema, roomTypeIdSchema, roomTypeListQuerySchema, updateRoomTypeSchema } from './room-type.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.post('/', requirePermission('room:create'), validateRequest(createRoomTypeSchema), createRoomType);
router.get('/', requirePermission('room:read'), validateRequest({ query: roomTypeListQuerySchema }), getRoomTypes);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomTypeIdSchema }), getRoomTypeById);
router.patch('/:id', requirePermission('room:update'), validateRequest({ params: roomTypeIdSchema, body: updateRoomTypeSchema }), updateRoomType);
router.delete('/:id', requirePermission('room:delete'), validateRequest({ params: roomTypeIdSchema }), deleteRoomType);

export default router;
