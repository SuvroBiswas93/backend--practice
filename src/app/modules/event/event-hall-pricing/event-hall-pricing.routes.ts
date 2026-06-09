import { validateRequest } from '@/app/middleware/zodValidation';
import express, { type Router } from 'express';
import { createEventHallPricing, deleteEventHallPricing, getEventHallPricingById, getEventHallPricings, updateEventHallPricing } from './event-hall-pricing.controller';
import { createEventHallPricingSchema, eventHallPricingIdSchema, eventHallPricingListQuerySchema, updateEventHallPricingSchema } from './event-hall-pricing.validation';
import { requireHotelScope } from '../../../middleware/hotelScope.middleware';

const router: Router = express.Router();

router.use(requireHotelScope);

router.get('/', validateRequest({ query: eventHallPricingListQuerySchema }), getEventHallPricings);
router.get('/:id', validateRequest({ params: eventHallPricingIdSchema }), getEventHallPricingById);
router.post('/', validateRequest(createEventHallPricingSchema), createEventHallPricing);
router.patch('/:id', validateRequest({ params: eventHallPricingIdSchema, body: updateEventHallPricingSchema }), updateEventHallPricing);
router.delete('/:id', validateRequest({ params: eventHallPricingIdSchema }), deleteEventHallPricing);

export default router;
