import express from 'express';
import reservationRootRouter from './root/reservation.routes';

const route: express.Router = express.Router();

route.use('/', reservationRootRouter);

export default route;
