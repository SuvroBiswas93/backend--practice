import express from 'express';
import reservationRootRouter from './root/reservation.routes';
import reservationServiceRouter from './reservation-service/reservation-service.routes';
import currencyRouter from './currency/currency.routes';

import { enforceHotelScope } from '@/app/middleware';

const route: express.Router = express.Router();

route.use(enforceHotelScope);

route.use('/currencies', currencyRouter);
route.use('/services', reservationServiceRouter);
route.use('/', reservationRootRouter);

export default route;
