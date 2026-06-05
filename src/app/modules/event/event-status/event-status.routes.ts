import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventStatus, deleteEventStatus, getEventStatusById, getEventStatuses, updateEventStatus } from './event-status.controller';
import { createEventStatusSchema, eventStatusIdSchema, eventStatusListQuerySchema, updateEventStatusSchema } from './event-status.validation';
import { authenticate } from '@/app/middleware/authenticate';

const router: Router = express.Router();

router.post('/', authenticate, validateRequest(createEventStatusSchema), createEventStatus);
router.get('/', authenticate, validateRequest({ query: eventStatusListQuerySchema }), getEventStatuses);
router.get('/:id', authenticate, validateRequest({ params: eventStatusIdSchema }), getEventStatusById);
router.patch('/:id', authenticate, validateRequest({ params: eventStatusIdSchema, body: updateEventStatusSchema }), updateEventStatus);
router.delete('/:id', authenticate, validateRequest({ params: eventStatusIdSchema }), deleteEventStatus);

export default router;
