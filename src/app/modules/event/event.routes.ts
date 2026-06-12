import express, { type Router } from 'express';
import eventBookingRouter from './event-booking/event-booking.routes';
import eventHallRouter from './event-hall/event-hall.routes';
import eventHallAvailabilityRouter from './event-hall-availability/event-hall-availability.routes';
import eventHallEventTypeRouter from './event-hall-event-type/event-hall-event-type.routes';
import eventHallFacilityRouter from './event-hall-facility/event-hall-facility.routes';
import eventHallImageRouter from './event-hall-image/event-hall-image.routes';
import eventHallPricingRouter from './event-hall-pricing/event-hall-pricing.routes';
import eventStatusRouter from './event-status/event-status.routes';
import eventTypeRouter from './event-type/event-type.routes';
import eventGalleryRouter from './gallery/gallery.routes';
import eventRootRouter from './root/event.routes';

import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();

router.use(enforceHotelScope);

router.use('/gallery', eventGalleryRouter);
router.use('/halls', eventHallRouter);
router.use('/hall-images', eventHallImageRouter);
router.use('/hall-facilities', eventHallFacilityRouter);
router.use('/hall-event-types', eventHallEventTypeRouter);
router.use('/hall-pricings', eventHallPricingRouter);
router.use('/hall-availabilities', eventHallAvailabilityRouter);
router.use('/bookings', eventBookingRouter);
router.use('/types', eventTypeRouter);
router.use('/status', eventStatusRouter);
router.use('/', eventRootRouter);

export default router;
