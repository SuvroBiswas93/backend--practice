import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createRoom, deleteRoom, getRoomById, getRooms, getRoomsByType, updateRoom } from './room-unit.controller';
import { createRoomUnitSchema, roomTypeIdSchema, roomUnitIdSchema, roomUnitListQuerySchema, updateRoomUnitSchema } from './room-unit.validation';

import { requirePermission } from '@/app/middleware';
import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();
router.use(enforceHotelScope);
router.post('/', requirePermission('room:create'), validateRequest(createRoomUnitSchema), createRoom);
router.get('/', requirePermission('room:read'), validateRequest({ query: roomUnitListQuerySchema }), getRooms);
router.get('/by-type/:id', requirePermission('room:read'), validateRequest({ params: roomTypeIdSchema }), getRoomsByType);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomUnitIdSchema }), getRoomById);
router.patch('/:id', requirePermission('room:update'), validateRequest({ params: roomUnitIdSchema, body: updateRoomUnitSchema }), updateRoom);
router.delete('/:id', requirePermission('room:delete'), validateRequest({ params: roomUnitIdSchema }), deleteRoom);

export default router;
