import { Router } from 'express';
import { validateRequest } from '@/app/middleware/zodValidation';
import { createOutletSchema, updateOutletSchema, outletIdParamsSchema, toggleOutletStatusSchema } from './outlet.validation.js';
import { createOutletHandler, getAllOutletsHandler, getOutletByIdHandler, updateOutletHandler, toggleOutletStatusHandler } from './outlet.controller.js';

const router: Router = Router();

// POST /api/v1/restaurant/outlets
router.post('/', validateRequest(createOutletSchema), createOutletHandler);

// GET /api/v1/restaurant/outlets
router.get('/', getAllOutletsHandler);

// GET /api/v1/restaurant/outlets/:id
router.get('/:id', validateRequest({ params: outletIdParamsSchema }), getOutletByIdHandler);

// PUT /api/v1/restaurant/outlets/:id
router.put('/:id', validateRequest({ params: outletIdParamsSchema }), validateRequest(updateOutletSchema), updateOutletHandler);

// PATCH /api/v1/restaurant/outlets/:id/status
router.patch('/:id/status', validateRequest({ params: outletIdParamsSchema, body: toggleOutletStatusSchema }), toggleOutletStatusHandler);

export default router;
