
import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import {
    createRoomSchema,
    updateRoomSchema,
    roomIdParamsSchema,
} from './room.validation.js';
import {
    createRoomHandler,
    getAllRoomsHandler,
    getRoomByIdHandler,
    updateRoomHandler,
    toggleRoomActiveHandler,
} from './room.controller.js';

const router: Router = Router();

// POST /api/v1/rooms — Create a new room (validates request body)
router.post('/', validateRequest(createRoomSchema), createRoomHandler);

// GET /api/v1/rooms — List all active rooms for the current hotel
router.get('/', getAllRoomsHandler);

// GET /api/v1/rooms/:id — Get a single room by ID (validates param UUID format)
router.get('/:id', validateRequest(roomIdParamsSchema, 'params'), getRoomByIdHandler);

// PUT /api/v1/rooms/:id — Full or partial update of a room
router.put(
    '/:id',
    validateRequest(roomIdParamsSchema, 'params'),
    validateRequest(updateRoomSchema),
    updateRoomHandler,
);

// PATCH /api/v1/rooms/:id/active — Toggle room active/inactive status
router.patch(
    '/:id/active',
    validateRequest(roomIdParamsSchema, 'params'),
    toggleRoomActiveHandler,
);

export default router;
