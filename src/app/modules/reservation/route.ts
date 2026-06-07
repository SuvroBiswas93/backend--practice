import express from 'express';
import reservationRootRouter from './root/reservation.routes';
import reservationServiceRouter from './reservation-service/reservation-service.routes';
import currencyRouter from './currency/currency.routes';

const route: express.Router = express.Router();

route.use('/', reservationRootRouter);
route.use('/services', reservationServiceRouter);
route.use('/currencies', currencyRouter);

export default route;
