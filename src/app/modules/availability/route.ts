import  availabilityRouter  from '@modules/availability/availability.route';
import express from 'express';

const route: express.Router = express.Router();

route.use('/:hotelId/availability', availabilityRouter);

export default route
