import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createGuest, deleteGuest, getGuestById, getGuests, updateGuest } from './guest.controller';
import { createGuestSchema, guestIdSchema, guestListQuerySchema, updateGuestSchema } from './guest.validation';
import { requirePermission } from '@/app/middleware';
import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();
router.use(enforceHotelScope);
router.post('/', requirePermission('guest:create'), validateRequest(createGuestSchema), createGuest);
router.get('/', requirePermission('guest:read'), validateRequest({ query: guestListQuerySchema }), getGuests);
router.get('/:id', requirePermission('guest:read'), validateRequest({ params: guestIdSchema }), getGuestById);
router.patch('/:id', requirePermission('guest:update'), validateRequest({ params: guestIdSchema, body: updateGuestSchema }), updateGuest);
router.delete('/:id', requirePermission('guest:delete'), validateRequest({ params: guestIdSchema }), deleteGuest);

export default router;
