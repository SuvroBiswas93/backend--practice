import express, { type Router } from 'express';
import eventRootRouter from './root/event.routes';
import eventHallRouter from './event-hall/event-hall.routes';
import eventBookingRouter from './event-booking/event-booking.routes';
import eventGalleryRouter from './event-gallery/gallery.routes';

const router: Router = express.Router();

router.use('/halls', eventHallRouter);
router.use('/bookings', eventBookingRouter);
router.use('/gallery', eventGalleryRouter);
router.use('/', eventRootRouter);

export default router;
