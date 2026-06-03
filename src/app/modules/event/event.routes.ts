import express, { type Router } from 'express';
import eventBookingRouter from './event-booking/event-booking.routes';
import eventGalleryRouter from './event-gallery/gallery.routes';
import eventHallRouter from './event-hall/event-hall.routes';
import eventStatusRouter from './event-status/event-status.routes';
import eventTypeRouter from './event-type/event-type.routes';
import eventRootRouter from './root/event.routes';

const router: Router = express.Router();

router.use('/gallery', eventGalleryRouter);
router.use('/halls', eventHallRouter);
router.use('/bookings', eventBookingRouter);
router.use('/types', eventTypeRouter);
router.use('/statuses', eventStatusRouter);
router.use('/', eventRootRouter);

export default router;
