import { Router } from 'express';
import roomTypeRouter from '@modules/room/root/room-type.routes';
import amenityRouter from '@modules/room/amenity/amenity.routes';
import roomUnitRouter from '@modules/room/room-unit/room-unit.routes';
import imageRouter from '@modules/room/image/image.routes';

const router: Router = Router();

router.use('/', roomTypeRouter);
router.use('/', amenityRouter);
router.use('/', roomUnitRouter);
router.use('/', imageRouter);

export default router;
