// room.routes.ts

import { Router } from 'express';

import {
    createRoom,
    getAllRooms,
    getRoomById,
    updateRoom,
    toggleRoomActive,
} from './room.controller.js';

const router: Router = Router();

router.post('/', createRoom);
router.get('/', getAllRooms);
router.get('/:id', getRoomById);
router.put('/:id', updateRoom);
router.patch('/:id/active', toggleRoomActive);

export default router;