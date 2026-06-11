import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallPricing, deleteEventHallPricing, getEventHallPricingById, getEventHallPricings, updateEventHallPricing } from './event-hall-pricing.controller';
import { createEventHallPricingSchema, eventHallPricingIdSchema, eventHallPricingListQuerySchema, updateEventHallPricingSchema } from './event-hall-pricing.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';
import { requirePermission } from '@/app/middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', requirePermission('event-hall-pricing:read'), validateRequest({ query: eventHallPricingListQuerySchema }), getEventHallPricings);
router.get('/:id', requirePermission('event-hall-pricing:read'), validateRequest({ params: eventHallPricingIdSchema }), getEventHallPricingById);
router.post('/', requirePermission('event-hall-pricing:create'), validateRequest(createEventHallPricingSchema), createEventHallPricing);
router.patch(
    '/:id',
    requirePermission('event-hall-pricing:update'),
    validateRequest({ params: eventHallPricingIdSchema, body: updateEventHallPricingSchema }),
    updateEventHallPricing,
);
router.delete('/:id', requirePermission('event-hall-pricing:delete'), validateRequest({ params: eventHallPricingIdSchema }), deleteEventHallPricing);

export default router;
