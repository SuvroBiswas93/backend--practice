import reservationRouter from '@modules/reservation/reservation.route';
import express from 'express';

const route: express.Router = express.Router();

route.use('/:hotelId/reservations', reservationRouter);


export default route;
