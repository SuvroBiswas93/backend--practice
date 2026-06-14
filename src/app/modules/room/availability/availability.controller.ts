// mahi — Express handlers for the room availability module
// mahi — Two endpoints: admin (status board) and public (guest-facing list).

import type { Request, Response } from 'express';
import { asyncHandler, successResponse } from '@/app/utils';
import * as s from './availability.service';
import type { RoomStatusQuery, PublicRoomAvailableQuery } from './availability.validation';

// ─── Admin: GET /rooms/status (merged from room-unit/room-status.controller) ────

// mahi — admin: GET /rooms/status — every room of a hotel with per-day status
export const getRoomsWithStatusHandler = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as RoomStatusQuery;
    const data = await s.getRoomsWithStatus(query.hotelId, query.from, query.to);
    return successResponse(res, {
        statusCode: 200,
        message: 'Rooms with status fetched successfully',
        data,
    });
});

// ─── Public: GET /rooms/available (merged from availability/public-availability.controller) ────

// mahi — public: GET /rooms/room/available — list rooms of an ACTIVE hotel that are free for the range
export const listPublicAvailableRoomsHandler = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as PublicRoomAvailableQuery;
    const data = await s.listPublicAvailableRooms(query.hotelId, query.from, query.to);
    return successResponse(res, {
        statusCode: 200,
        message: 'Available rooms fetched successfully',
        data,
    });
});
