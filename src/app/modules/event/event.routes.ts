import express, { type Router } from 'express';
import {
    approveEvent,
    archiveEvent,
    createEvent,
    deleteEvent,
    getEventBySlug,
    getEvents,
    getLiveEvents,
    publishEvent,
    updateEvent,
} from './event.controller';

const router: Router = express.Router();

router.post('/', createEvent);
router.get('/', getEvents);
router.get('/live', getLiveEvents);
router.get('/:slug', getEventBySlug);
router.patch('/:id', updateEvent);
router.delete('/:id', deleteEvent);
router.post('/:id/approve', approveEvent);
router.post('/:id/publish', publishEvent);
router.post('/:id/archive', archiveEvent);

export default router;
