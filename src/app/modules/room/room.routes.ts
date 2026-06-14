import express, { type Router } from 'express';
import amenityRouter from './amenity/amenity.routes';
import availabilityRouter from './availability/availability.routes';
import bookingRouter from './booking/booking.routes';
import imageRouter from './image/image.routes';
import roomUnitRouter from './room-unit/room-unit.routes';
import roomTypeRouter from './root/room-type.routes';

import { enforceHotelScope } from '@/app/middleware';

const router: Router = express.Router();

router.use(enforceHotelScope);

router.use('/amenities', amenityRouter);
router.use('/availabilities', availabilityRouter);
router.use('/bookings', bookingRouter);
router.use('/room-units', roomUnitRouter);
router.use('/images', imageRouter);
router.use('/', roomTypeRouter);

export default router;
