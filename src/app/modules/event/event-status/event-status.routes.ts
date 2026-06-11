import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventStatus, deleteEventStatus, getEventStatusById, getEventStatuses, updateEventStatus } from './event-status.controller';
import { createEventStatusSchema, eventStatusIdSchema, eventStatusListQuerySchema, updateEventStatusSchema } from './event-status.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.post('/', requirePermission('event-status:create'), validateRequest(createEventStatusSchema), createEventStatus);
router.get('/', requirePermission('event-status:read'), validateRequest({ query: eventStatusListQuerySchema }), getEventStatuses);
router.get('/:id', requirePermission('event-status:read'), validateRequest({ params: eventStatusIdSchema }), getEventStatusById);
router.patch('/:id', requirePermission('event-status:update'), validateRequest({ params: eventStatusIdSchema, body: updateEventStatusSchema }), updateEventStatus);
router.delete('/:id', requirePermission('event-status:delete'), validateRequest({ params: eventStatusIdSchema }), deleteEventStatus);

export default router;
