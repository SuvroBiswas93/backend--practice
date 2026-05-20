import express, { type Router } from 'express';
import {
    createEventHall,
    deleteEventHall,
    getEventHallAvailability,
    getEventHallBySlug,
    getEventHalls,
    updateEventHall,
} from './event-hall.controller';

const router: Router = express.Router();

router.post('/', createEventHall);
router.get('/', getEventHalls);
router.get('/:id/availability', getEventHallAvailability);
router.get('/:slug', getEventHallBySlug);
router.patch('/:id', updateEventHall);
router.delete('/:id', deleteEventHall);

export default router;
