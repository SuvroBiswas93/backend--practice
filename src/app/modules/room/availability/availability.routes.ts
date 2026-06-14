import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import {
    createRoomAvailability,
    deleteRoomAvailability,
    getRoomAvailabilities,
    getRoomAvailabilityById,
    updateRoomAvailability,
} from './availability.controller';
import {
    createRoomAvailabilitySchema,
    roomAvailabilityIdSchema,
    roomAvailabilityListQuerySchema,
    updateRoomAvailabilitySchema,
} from './availability.validation';

import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.get('/', requirePermission('room:read'), validateRequest({ query: roomAvailabilityListQuerySchema }), getRoomAvailabilities);
router.get('/:id', requirePermission('room:read'), validateRequest({ params: roomAvailabilityIdSchema }), getRoomAvailabilityById);
router.post('/', requirePermission('room:create'), validateRequest(createRoomAvailabilitySchema), createRoomAvailability);
router.patch(
    '/:id',
    requirePermission('room:update'),
    validateRequest({ params: roomAvailabilityIdSchema, body: updateRoomAvailabilitySchema }),
    updateRoomAvailability,
);
router.delete('/:id', requirePermission('room:delete'), validateRequest({ params: roomAvailabilityIdSchema }), deleteRoomAvailability);

export default router;
