/**
 * Availability Service (Class-based OOP)
 *
 * All data-access + business logic in one class.
 * Uses Prisma Availability + Booking + Room + CouponCode models.
 *
 * Prisma models:
 *  Availability : { id, roomId, date, isBlocked, blockedBy, reason, priceOverride }
 *  Room         : { id, hotelId, slug, name, pricePerNight, amenities, photos[], ... }
 *  Booking      : { roomId, hotelId, checkIn, checkOut, status }
 *  CouponCode   : { code, hotelId, discountType, discountValue, ... }
 */

import { prisma } from '@lib/prisma.js';

import type {
    AvailableRoom,
    CalendarData,
    CalendarDayEntry,
    DailyAvailabilityEntry,
    PricingInfo,
    RoomPhotoItem,
    AvailabilityCheckResult,
    InventoryLockResult,
    SearchAvailabilityInput,
    CalendarQueryInput,
    RoomAvailabilityQueryInput,
    BlockDatesInput,
    UnblockDatesInput,
    SetDatePriceInput,
} from './availability.interface';

import {
    NotFoundError,
    ConflictError,
    ValidationError,
} from '@utils/errors/api-error.js';

// ─── Booking statuses that count as "occupied" ────────────────────────────────

const ACTIVE_RESERVATION_STATUSES = ['PENDING', 'CONFIRMED', 'CHECKED_IN'] as const;

// ─── AvailabilityService Class ────────────────────────────────────────────────

class AvailabilityService {
    // ── Private Helpers ──────────────────────────────────────────────────────

    /**
     * Calculates total nights between checkIn and checkOut.
     */
    private _calcNights(checkIn: Date | string, checkOut: Date | string): number {
        return Math.round(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
        );
    }

    /**
     * Generates every night date in [checkIn, checkOut) — excludes checkOut.
     */
    private _generateNightDates(checkIn: Date, checkOut: Date): Date[] {
        const dates: Date[] = [];
        const cursor = new Date(checkIn);
        cursor.setUTCHours(0, 0, 0, 0);
        const end = new Date(checkOut);
        end.setUTCHours(0, 0, 0, 0);
        while (cursor < end) {
            dates.push(new Date(cursor));
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        return dates;
    }

    /**
     * Formats a Date to "YYYY-MM-DD" key string.
     */
    private _toDateKey(date: Date): string {
        return date.toISOString().split('T')[0]!;
    }

    /**
     * Calculates discount amount from coupon for a given subtotal.
     */
    private _calcDiscount(
        coupon: { discountType: string; discountValue: { toString: () => string } } | null,
        subtotal: number,
        applicableRoomIds: string[],
        roomId: string,
    ): number {
        if (!coupon) return 0;

        const applicable =
            applicableRoomIds.length === 0 || applicableRoomIds.includes(roomId);

        if (!applicable) return 0;

        const value = Number(coupon.discountValue);
        return coupon.discountType === 'PERCENT'
            ? (subtotal * value) / 100
            : value;
    }

    // ── 1. Search Available Rooms ────────────────────────────────────────────

    /**
     * Guest-facing availability search.
     * Returns all active rooms that are fully free for every night in [checkIn, checkOut).
     */
    async searchAvailableRooms(
        hotelId: string,
        input: SearchAvailabilityInput,
    ): Promise<AvailableRoom[]> {
        const { checkIn, checkOut, adults, children, rooms: requestedRooms, promoCode } = input;
        const totalNights = this._calcNights(checkIn, checkOut);

        // Fetch all active rooms with enough capacity
        const allRooms = await prisma.room.findMany({
            where: {
                hotelId,
                isActive: true,
                maxAdults: { gte: adults },
                maxChildren: { gte: children },
            },
            include: {
                photos: true,
                availabilityBlocks: {
                    where: {
                        date: { gte: checkIn, lt: checkOut },
                        isBlocked: true,
                    },
                },
                reservationRooms: {
                    where: {
                        reservation: {
                            reservationStatus: { in: [...ACTIVE_RESERVATION_STATUSES] },
                            checkIn: { lt: checkOut },
                            checkOut: { gt: checkIn },
                        },
                    },
                    select: { id: true },
                },
            },
            orderBy: { sortOrder: 'asc' },
        });

        // Keep only rooms with zero blocks AND zero overlapping reservations
        const availableRooms = allRooms.filter(
            (room) =>
                room.availabilityBlocks.length === 0 && room.reservationRooms.length === 0,
        );

        if (availableRooms.length === 0) return [];

        // Resolve coupon once for all rooms
        const coupon = promoCode
            ? await prisma.couponCode.findFirst({
                  where: {
                      hotelId,
                      code: promoCode,
                      isActive: true,
                      OR: [{ startDate: null }, { startDate: { lte: checkIn } }],
                      AND: [{ OR: [{ endDate: null }, { endDate: { gte: checkOut } }] }],
                  },
              })
            : null;

        // Build enriched response
        return availableRooms.map((room) => {
            const basePrice = Number(room.pricePerNight);
            const cleaningFee = room.cleaningFee !== null ? Number(room.cleaningFee) : null;
            const serviceFee = room.serviceFee !== null ? Number(room.serviceFee) : null;

            const subtotal = basePrice * totalNights * requestedRooms;
            const discountAmount = this._calcDiscount(
                coupon,
                subtotal,
                coupon?.applicableRoomIds ?? [],
                room.id,
            );
            const extras =
                (cleaningFee ?? 0) * requestedRooms + (serviceFee ?? 0) * requestedRooms;
            const totalPrice = Math.max(0, subtotal + extras - discountAmount);

            const pricing: PricingInfo = {
                pricePerNight: basePrice,
                cleaningFee,
                serviceFee,
                discountAmount,
                totalPrice,
                currency: 'BDT',
                totalNights,
                requestedRooms,
            };

            const rawPhotos = Array.isArray(room.photos) ? room.photos : [];
            const photos: RoomPhotoItem[] = rawPhotos.map((photo: any, index: number) => {
                if (typeof photo === 'string') {
                    return {
                        id: `photo-${index}`,
                        url: photo,
                        thumbnailUrl: null,
                        caption: null,
                        sortOrder: index,
                    };
                }
                return {
                    id: photo?.id || `photo-${index}`,
                    url: photo?.url || '',
                    thumbnailUrl: photo?.thumbnailUrl || null,
                    caption: photo?.caption || null,
                    sortOrder: photo?.sortOrder || index,
                };
            });

            return {
                id: room.id,
                hotelId: room.hotelId,
                slug: room.slug,
                name: room.name,
                description: room.description ?? null,
                shortDescription: room.shortDescription ?? null,
                maxGuests: room.maxGuests,
                maxAdults: room.maxAdults,
                maxChildren: room.maxChildren,
                sizeSqm: room.sizeSqm ?? null,
                bedType: room.bedType ?? null,
                bedCount: room.bedCount,
                amenities: room.amenities,
                photos,
                isActive: room.isActive,
                pricing,
            } satisfies AvailableRoom;
        });
    }

    // ── 2. Daily Availability for Single Room ────────────────────────────────

    /**
     * Returns day-by-day availability for one room.
     * Used on the room detail page date picker.
     */
    async getRoomDailyAvailability(
        hotelId: string,
        roomId: string,
        input: RoomAvailabilityQueryInput,
    ): Promise<DailyAvailabilityEntry[]> {
        const { checkIn, checkOut } = input;

        const room = await prisma.room.findFirst({
            where: { id: roomId, hotelId },
            select: { id: true },
        });
        if (!room) throw new NotFoundError('Room not found');

        const [blocks, reservationRooms] = await Promise.all([
            prisma.availability.findMany({
                where: { roomId, date: { gte: checkIn, lt: checkOut } },
                orderBy: { date: 'asc' },
            }),
            prisma.reservationRoom.findMany({
                where: {
                    roomTypeId: roomId,
                    reservation: {
                        reservationStatus: { in: [...ACTIVE_RESERVATION_STATUSES] },
                        checkIn: { lt: checkOut },
                        checkOut: { gt: checkIn },
                    },
                },
                select: { reservation: { select: { checkIn: true, checkOut: true } } },
            }),
        ]);

        const blockMap = new Map(blocks.map((b) => [this._toDateKey(b.date), b]));

        const bookedDateSet = new Set<string>();
        for (const rr of reservationRooms) {
            for (const d of this._generateNightDates(rr.reservation.checkIn, rr.reservation.checkOut)) {
                bookedDateSet.add(this._toDateKey(d));
            }
        }

        return this._generateNightDates(checkIn, checkOut).map((date) => {
            const key = this._toDateKey(date);
            const block = blockMap.get(key);
            const isBlocked = block?.isBlocked ?? false;
            const isBooked = bookedDateSet.has(key);

            return {
                date: key,
                available: !isBlocked && !isBooked,
                isBlocked,
                isBooked,
                priceOverride:
                    block?.priceOverride != null ? Number(block.priceOverride) : null,
                reason: block?.reason ?? null,
            } satisfies DailyAvailabilityEntry;
        });
    }

    // ── 3. Calendar View (Hotel Dashboard) ──────────────────────────────────

    /**
     * Returns a full calendar grid for a given month.
     * Used by hotel staff dashboard.
     */
    async getCalendar(hotelId: string, input: CalendarQueryInput): Promise<CalendarData> {
        const { year, month, roomId } = input;

        const startDate = new Date(Date.UTC(year, month - 1, 1));
        const endDate = new Date(Date.UTC(year, month, 1)); // exclusive

        const rooms = await prisma.room.findMany({
            where: {
                hotelId,
                isActive: true,
                ...(roomId ? { id: roomId } : {}),
            },
            select: { id: true, name: true },
        });

        if (rooms.length === 0) return {};

        const roomIds = rooms.map((r) => r.id);
        const roomNameMap = new Map(rooms.map((r) => [r.id, r.name]));

        const [blocks, reservationRooms] = await Promise.all([
            prisma.availability.findMany({
                where: {
                    roomId: { in: roomIds },
                    date: { gte: startDate, lt: endDate },
                },
                orderBy: [{ date: 'asc' }, { roomId: 'asc' }],
            }),
            prisma.reservationRoom.findMany({
                where: {
                    roomTypeId: { in: roomIds },
                    reservation: {
                        reservationStatus: { in: [...ACTIVE_RESERVATION_STATUSES] },
                        checkIn: { lt: endDate },
                        checkOut: { gt: startDate },
                    },
                },
                select: { roomTypeId: true, reservation: { select: { checkIn: true, checkOut: true } } },
            }),
        ]);

        // Build booked date set per room
        const bookedMap = new Map<string, Set<string>>();
        for (const rr of reservationRooms) {
            if (!bookedMap.has(rr.roomTypeId)) bookedMap.set(rr.roomTypeId, new Set());
            for (const d of this._generateNightDates(rr.reservation.checkIn, rr.reservation.checkOut)) {
                bookedMap.get(rr.roomTypeId)!.add(this._toDateKey(d));
            }
        }

        // Build block lookup
        const blockMap = new Map(
            blocks.map((b) => [`${b.roomId}|${this._toDateKey(b.date)}`, b]),
        );

        // Build calendar grid
        const calendar: CalendarData = {};

        for (const date of this._generateNightDates(startDate, endDate)) {
            const dateKey = this._toDateKey(date);
            calendar[dateKey] = [];

            for (const room of rooms) {
                const block = blockMap.get(`${room.id}|${dateKey}`);
                const isBlocked = block?.isBlocked ?? false;
                const isBooked = bookedMap.get(room.id)?.has(dateKey) ?? false;

                const entry: CalendarDayEntry = {
                    roomId: room.id,
                    roomName: roomNameMap.get(room.id) ?? room.id,
                    isBlocked,
                    isBooked,
                    priceOverride:
                        block?.priceOverride != null ? Number(block.priceOverride) : null,
                    reason: block?.reason ?? null,
                    blockedBy: block?.blockedBy ?? null,
                };

                calendar[dateKey]!.push(entry);
            }
        }

        return calendar;
    }

    // ── 4. Quick Availability Check (for booking flow) ───────────────────────

    /**
     * Checks if a room is fully available for a date range.
     * Returns detailed breakdown of blocked/booked dates.
     */
    async checkRoomAvailability(
        roomId: string,
        checkIn: Date,
        checkOut: Date,
    ): Promise<AvailabilityCheckResult> {
        const totalNights = this._calcNights(checkIn, checkOut);
        const nightDates = this._generateNightDates(checkIn, checkOut);

        const [blocks, reservationRooms] = await Promise.all([
            prisma.availability.findMany({
                where: {
                    roomId,
                    date: { gte: checkIn, lt: checkOut },
                    isBlocked: true,
                },
            }),
            prisma.reservationRoom.findMany({
                where: {
                    roomTypeId: roomId,
                    reservation: {
                        reservationStatus: { in: [...ACTIVE_RESERVATION_STATUSES] },
                        checkIn: { lt: checkOut },
                        checkOut: { gt: checkIn },
                    },
                },
                select: { reservation: { select: { checkIn: true, checkOut: true } } },
            }),
        ]);

        const blockedDates = blocks.map((b) => this._toDateKey(b.date));

        const bookedDateSet = new Set<string>();
        for (const rr of reservationRooms) {
            for (const d of this._generateNightDates(rr.reservation.checkIn, rr.reservation.checkOut)) {
                bookedDateSet.add(this._toDateKey(d));
            }
        }

        const bookedDates = [...bookedDateSet].filter((d) =>
            nightDates.some((nd) => this._toDateKey(nd) === d),
        );

        return {
            isAvailable: blockedDates.length === 0 && bookedDates.length === 0,
            totalNights,
            blockedDates,
            bookedDates,
        };
    }

    // ── 5. Lock & Validate Inventory ($transaction safe) ─────────────────────

    /**
     * Validates room availability inside a Prisma $transaction.
     * Throws ConflictError if blocked or already booked.
     * Call this from the booking service before creating a Booking record.
     */
    async lockAndValidateInventory(
        tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
        roomId: string,
        checkIn: Date,
        checkOut: Date,
    ): Promise<InventoryLockResult> {
        if (checkIn >= checkOut) {
            throw new ValidationError('Check-out date must be after check-in date');
        }

        const [blocks, overlappingReservationRooms] = await Promise.all([
            tx.availability.findMany({
                where: {
                    roomId,
                    date: { gte: checkIn, lt: checkOut },
                    isBlocked: true,
                },
            }),
            tx.reservationRoom.findMany({
                where: {
                    roomTypeId: roomId,
                    reservation: {
                        reservationStatus: { in: [...ACTIVE_RESERVATION_STATUSES] },
                        checkIn: { lt: checkOut },
                        checkOut: { gt: checkIn },
                    },
                },
                select: { id: true },
            }),
        ]);

        if (blocks.length > 0) {
            throw new ConflictError(
                `Room is blocked on ${blocks.length} date(s) in the requested range`,
            );
        }

        if (overlappingReservationRooms.length > 0) {
            throw new ConflictError('Room is already booked for the requested dates');
        }

        const room = await tx.room.findUnique({
            where: { id: roomId },
            select: { pricePerNight: true },
        });
        if (!room) throw new NotFoundError('Room not found');

        const nightDates = this._generateNightDates(checkIn, checkOut);

        return {
            roomId,
            dates: nightDates.map((d) => this._toDateKey(d)),
            pricePerNight: Number(room.pricePerNight),
        };
    }

    // ── 6. Block Dates (admin — maintenance / stop-sell) ─────────────────────

    /**
     * Blocks specific dates for a room (upsert — safe to call multiple times).
     */
    async blockDates(input: BlockDatesInput): Promise<number> {
        const { roomId, dates, blockedBy, reason } = input;

        const result = await prisma.$transaction(
            dates.map((date) =>
                prisma.availability.upsert({
                    where: { roomId_date: { roomId, date } },
                    create: {
                        roomId,
                        date,
                        isBlocked: true,
                        blockedBy,
                        reason: reason ?? null,
                    },
                    update: {
                        isBlocked: true,
                        blockedBy,
                        reason: reason ?? null,
                    },
                }),
            ),
        );

        return result.length;
    }

    // ── 7. Unblock Dates ─────────────────────────────────────────────────────

    /**
     * Unblocks previously blocked dates (sets isBlocked = false).
     */
    async unblockDates(input: UnblockDatesInput): Promise<number> {
        const { roomId, dates } = input;

        const { count } = await prisma.availability.updateMany({
            where: {
                roomId,
                date: { in: dates },
                isBlocked: true,
            },
            data: {
                isBlocked: false,
                blockedBy: null,
                reason: null,
            },
        });

        return count;
    }

    // ── 8. Set Per-Date Price Override ───────────────────────────────────────

    /**
     * Sets or clears a price override for a specific date.
     * Useful for peak season, events, weekend pricing, etc.
     */
    async setDatePriceOverride(input: SetDatePriceInput): Promise<void> {
        const { roomId, date, priceOverride } = input;

        await prisma.availability.upsert({
            where: { roomId_date: { roomId, date } },
            create: { roomId, date, isBlocked: false, priceOverride },
            update: { priceOverride },
        });
    }

    // ── 9. Release Inventory on Cancellation ─────────────────────────────────

    /**
     * Called when a booking is cancelled.
     * Clears any availability blocks that were set by that booking.
     * Note: the Booking record itself tracks occupancy — changing status
     * to CANCELLED automatically frees the room for new bookings.
     */
    async releaseInventoryOnCancellation(
        roomId: string,
        checkIn: Date,
        checkOut: Date,
    ): Promise<void> {
        await prisma.availability.updateMany({
            where: {
                roomId,
                date: { gte: checkIn, lt: checkOut },
                blockedBy: 'booking',
            },
            data: {
                isBlocked: false,
                blockedBy: null,
                reason: null,
            },
        });
    }
}

// ─── Export singleton instance ────────────────────────────────────────────────

export const availabilityService = new AvailabilityService();
