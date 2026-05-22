import { prisma } from '@lib/prisma.js';
import { AppError } from '@middleware/errorMiddleware.js';
import { availabilityService } from '@modules/availability/availability.service.js';
import type {
    AdditionalCharge,
    CancelReservationInput,
    CheckInInput,
    CheckOutInput,
    CreateReservationInput,
    EnrichedRoomSelection,
    EnrichedService,
    ListReservationsQuery,
    ReservationDbClient,
    ReservationListItem,
    ReservationTxClient,
    ReservationWithRelations,
    UpdateReservationInput,
} from './reservation.interface';
import { PaymentStatus, ReservationStatus, VALID_STATUS_TRANSITIONS } from './reservation.interface';
import { cancelReservationSchema, checkInSchema, checkOutSchema, createReservationSchema, listReservationsQuerySchema, updateReservationSchema } from './reservation.validation';

// ─── Single cast point ────────────────────────────────────────────────────────
// Reservation, Guest, ReservationRoom, ReservationService and the HMS-flavour
// Payment model do not exist in the Prisma schema yet. Cast once here; remove
// `as unknown` once the schema migration has been applied.
const db = prisma as unknown as ReservationDbClient;

// ─── Queue / Cache Placeholders ───────────────────────────────────────────────

const redis = {
    /** TODO: Replace with real ioredis client. */
    get: async (_key: string): Promise<string | null> => null,
    /** TODO: Replace with real ioredis client. */
    setex: async (_key: string, _ttlSeconds: number, _value: string): Promise<void> => undefined,
};

const enqueueNotification = (data: { type: string; reservationId: string; hotelId: string; reason?: string }): void => {
    // TODO: Wire up Bull / BullMQ queue
    console.log('[Notification Queue] Enqueued:', data);
};

const enqueueInvoice = (data: { reservationId: string; hotelId: string }): void => {
    // TODO: Wire up Bull / BullMQ queue
    console.log('[Invoice Queue] Enqueued:', data);
};

// ─── ReservationService ───────────────────────────────────────────────────────

class ReservationService {
    /**
     * Creates a new reservation inside an atomic transaction.
     * Performs idempotency check, live rate pricing, guest upsert,
     * inventory lock, room/service bookings and initial payment log.
     */
    async create(hotelId: string, payload: CreateReservationInput, createdBy: string): Promise<ReservationWithRelations> {
        const validated = createReservationSchema.parse(payload);
        const { guest, rooms, checkIn, checkOut, services = [], source, notes, promoCode, payAtHotel } = validated;

        // 1. Idempotency check
        const idempotencyKey = `idem:res:${hotelId}:${guest.email}:${checkIn.toISOString()}:${checkOut.toISOString()}`;
        const cached = await redis.get(idempotencyKey);
        if (cached) {
            return JSON.parse(cached) as ReservationWithRelations;
        }

        // 2. Enrich pricing from live rate-plan data
        const enrichedRooms = await this._enrichRoomSelections(hotelId, rooms);
        const enrichedServices = await this._enrichServices(hotelId, services);

        // 3. Atomic DB operations
        const reservation = (await db.$transaction(
            async (tx: ReservationTxClient) => {
                // A. Upsert guest record
                const guestRecord = (await tx.guest.upsert({
                    where: { hotelId_email: { hotelId, email: guest.email } },
                    create: { ...guest, hotelId },
                    update: {
                        firstName: guest.firstName,
                        lastName: guest.lastName,
                        phone: guest.phone,
                        nationality: guest.nationality ?? null,
                        passportNumber: guest.passportNumber ?? null,
                    },
                })) as { id: string };

                // B. Lock inventory for each room selection
                for (const selection of enrichedRooms) {
                    try {
                        // tx must be cast to the generated Prisma tx type — availability
                        // service uses native Prisma models (Availability, Booking).
                        await availabilityService.lockAndValidateInventory(
                            tx as unknown as Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
                            selection.roomTypeId,
                            checkIn,
                            checkOut,
                        );
                    } catch (err) {
                        const msg = err instanceof Error ? err.message : 'Inventory unavailable';
                        throw new AppError(`Inventory lock failed for room type ${selection.roomTypeId}: ${msg}`, 409);
                    }
                }

                // C. Compute totals
                const totalAmount = enrichedRooms.reduce((sum, s) => sum + s.roomPrice * s.quantity, 0) + enrichedServices.reduce((sum, s) => sum + s.totalPrice, 0);

                const totalNights = Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

                // D. Create reservation record
                const newReservation = (await tx.reservation.create({
                    data: {
                        hotelId,
                        guestId: guestRecord.id,
                        bookingReference: this._generateBookingRef(),
                        checkIn,
                        checkOut,
                        totalNights,
                        totalAmount,
                        reservationStatus: payAtHotel ? ReservationStatus.CONFIRMED : ReservationStatus.PENDING,
                        paymentStatus: PaymentStatus.PENDING,
                        source: source ?? 'WEBSITE',
                        notes: notes ?? null,
                        promoCode: promoCode ?? null,
                        createdBy,
                    },
                })) as { id: string };

                // E. Create reservation rooms
                await tx.reservationRoom.createMany({
                    data: enrichedRooms.map((s) => ({
                        reservationId: newReservation.id,
                        roomTypeId: s.roomTypeId,
                        ratePlanId: s.ratePlanId,
                        adults: s.adults,
                        children: s.children,
                        quantity: s.quantity,
                        roomPrice: s.roomPrice,
                    })),
                });

                // F. Create reservation services (if any)
                if (enrichedServices.length > 0) {
                    await tx.reservationService.createMany({
                        data: enrichedServices.map((s) => ({
                            reservationId: newReservation.id,
                            serviceId: s.serviceId,
                            serviceName: s.serviceName,
                            quantity: s.quantity,
                            unitPrice: s.unitPrice,
                            totalPrice: s.totalPrice,
                        })),
                    });
                }

                // G. Create initial payment log (online payment flow)
                if (!payAtHotel) {
                    await tx.payment.create({
                        data: {
                            reservationId: newReservation.id,
                            amount: totalAmount,
                            currency: 'BDT',
                            paymentStatus: PaymentStatus.PENDING,
                        },
                    });
                }

                return this.getById(newReservation.id, hotelId, tx);
            },
            {
                isolationLevel: 'Serializable',
                maxWait: 5000,
                timeout: 15000,
            },
        )) as ReservationWithRelations;

        // 4. Cache result and trigger background jobs
        await redis.setex(idempotencyKey, 600, JSON.stringify(reservation));
        enqueueNotification({ type: 'RESERVATION_PENDING', reservationId: reservation.id, hotelId });

        return reservation;
    }

    /**
     * Confirms a reservation after successful payment.
     * Typically called via a payment-gateway webhook handler.
     */
    async confirm(reservationId: string, hotelId: string, _transactionId?: string): Promise<ReservationWithRelations> {
        const reservation = await this.getById(reservationId, hotelId);

        if (reservation.reservationStatus === ReservationStatus.CONFIRMED) {
            return reservation;
        }

        const confirmed = await this.updateStatus(reservationId, hotelId, ReservationStatus.CONFIRMED, 'SYSTEM');

        enqueueInvoice({ reservationId, hotelId });
        enqueueNotification({ type: 'RESERVATION_CONFIRMED', reservationId, hotelId });

        return confirmed;
    }

    /**
     * Retrieves full details of a single reservation.
     * Accepts an optional transaction client for use inside $transaction callbacks.
     */
    async getById(id: string, hotelId: string, tx?: ReservationTxClient): Promise<ReservationWithRelations> {
        const client = tx ?? db;

        const reservation = (await client.reservation.findUnique({
            where: { id },
            include: {
                guest: true,
                rooms: {
                    include: {
                        roomType: { select: { id: true, name: true, bedType: true } },
                        ratePlan: { select: { id: true, name: true } },
                    },
                },
                services: true,
                payments: {
                    orderBy: { createdAt: 'desc' },
                    take: 5,
                },
            },
        })) as ReservationWithRelations | null;

        if (!reservation || reservation.hotelId !== hotelId) {
            throw new AppError('Reservation not found', 404);
        }

        return reservation;
    }

    /**
     * Looks up a reservation by hotel + booking reference.
     * Useful for guest self-service lookup pages.
     */
    async getByBookingRef(hotelId: string, bookingReference: string): Promise<ReservationWithRelations> {
        const reservation = (await db.reservation.findFirst({
            where: { hotelId, bookingReference },
            include: {
                guest: true,
                rooms: { include: { roomType: true, ratePlan: true } },
                services: true,
                payments: true,
            },
        })) as ReservationWithRelations | null;

        if (!reservation) {
            throw new AppError('Reservation not found', 404);
        }

        return reservation;
    }

    /**
     * Paginated, filtered reservation list for the staff dashboard.
     */
    async list(hotelId: string, filters: ListReservationsQuery): Promise<{ total: number; items: ReservationListItem[] }> {
        const { page, limit, status, source, checkInFrom, checkInTo, search, sortBy, sortOrder } = listReservationsQuerySchema.parse(filters);

        const skip = (page - 1) * limit;

        const where: Record<string, unknown> = {
            hotelId,
            ...(status && { reservationStatus: status }),
            ...(source && { source }),
            ...((checkInFrom ?? checkInTo) && {
                checkIn: {
                    ...(checkInFrom && { gte: checkInFrom }),
                    ...(checkInTo && { lte: checkInTo }),
                },
            }),
            ...(search && {
                OR: [
                    { bookingReference: { contains: search, mode: 'insensitive' } },
                    { guest: { firstName: { contains: search, mode: 'insensitive' } } },
                    { guest: { lastName: { contains: search, mode: 'insensitive' } } },
                    { guest: { email: { contains: search, mode: 'insensitive' } } },
                ],
            }),
        };

        const [total, items] = (await db.$transaction([
            db.reservation.count({ where }),
            db.reservation.findMany({
                where,
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
                include: {
                    guest: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
                    rooms: { include: { roomType: { select: { name: true } } } },
                    payments: {
                        select: { paymentStatus: true, amount: true },
                        take: 1,
                        orderBy: { createdAt: 'desc' },
                    },
                },
            }),
        ])) as [number, ReservationListItem[]];

        return { total, items };
    }

    /**
     * Updates mutable reservation details: notes, promo codes, and service lists.
     */
    async update(id: string, hotelId: string, payload: UpdateReservationInput, updatedBy: string): Promise<ReservationWithRelations> {
        const validated = updateReservationSchema.parse(payload);
        await this.getById(id, hotelId); // verify existence & tenant ownership

        return db.reservation.update({
            where: { id, hotelId },
            data: { ...validated, updatedBy },
        }) as Promise<ReservationWithRelations>;
    }

    /**
     * Cancels a reservation, releases inventory, and triggers refund notifications.
     */
    async cancel(id: string, hotelId: string, payload: CancelReservationInput, cancelledBy: string): Promise<ReservationWithRelations> {
        const validated = cancelReservationSchema.parse(payload);
        const reservation = await this.getById(id, hotelId);

        const updated = await this.updateStatus(id, hotelId, ReservationStatus.CANCELLED, cancelledBy);

        // Release availability blocks for each room type (non-fatal — cancellation proceeds either way)
        for (const room of reservation.rooms) {
            try {
                // TODO: use physical roomId once RoomType → Room assignment is tracked
                await availabilityService.releaseInventoryOnCancellation(room.roomTypeId, reservation.checkIn, reservation.checkOut);
            } catch (err) {
                console.warn('[ReservationService] Non-fatal inventory release warning:', err);
            }
        }

        enqueueNotification({
            type: validated.refundRequested ? 'RESERVATION_CANCELLED_REFUND_REQUESTED' : 'RESERVATION_CANCELLED',
            reservationId: id,
            hotelId,
            reason: validated.reason,
        });

        return updated;
    }

    /**
     * Handles physical guest check-in: validates the date, transitions status,
     * and assigns specific room IDs to the reservation.
     */
    async checkIn(id: string, hotelId: string, payload: CheckInInput, staffId: string): Promise<ReservationWithRelations> {
        const validated = checkInSchema.parse(payload);
        const reservation = await this.getById(id, hotelId);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const resCheckIn = new Date(reservation.checkIn);
        resCheckIn.setHours(0, 0, 0, 0);

        if (resCheckIn > today) {
            throw new AppError('Check-in is not yet permitted — check-in date has not arrived', 409);
        }

        const updated = await this.updateStatus(id, hotelId, ReservationStatus.CHECKED_IN, staffId);
        await this._assignPhysicalRooms(id, validated.roomIds);

        enqueueNotification({ type: 'GUEST_CHECKED_IN', reservationId: id, hotelId });

        return updated;
    }

    /**
     * Handles guest check-out and optionally applies additional charges.
     */
    async checkOut(id: string, hotelId: string, payload: CheckOutInput, staffId: string): Promise<ReservationWithRelations> {
        const validated = checkOutSchema.parse(payload);
        await this.getById(id, hotelId);

        if (validated.additionalCharges.length > 0) {
            await this._applyAdditionalCharges(id, validated.additionalCharges);
        }

        const updated = await this.updateStatus(id, hotelId, ReservationStatus.CHECKED_OUT, staffId);

        enqueueNotification({ type: 'GUEST_CHECKED_OUT', reservationId: id, hotelId });

        return updated;
    }

    /**
     * Validates a status transition against the allowed policy map and applies it.
     */
    async updateStatus(id: string, hotelId: string, newStatus: ReservationStatus, updatedBy: string): Promise<ReservationWithRelations> {
        const current = (await db.reservation.findFirst({
            where: { id, hotelId },
        })) as { reservationStatus: ReservationStatus } | null;

        if (!current) {
            throw new AppError('Reservation not found', 404);
        }

        const allowed = VALID_STATUS_TRANSITIONS[current.reservationStatus];

        if (!allowed?.includes(newStatus)) {
            throw new AppError(`Cannot transition from ${current.reservationStatus} to ${newStatus}`, 409);
        }

        return db.reservation.update({
            where: { id },
            data: { reservationStatus: newStatus, updatedBy },
        }) as Promise<ReservationWithRelations>;
    }

    // ─── Private Helpers ───────────────────────────────────────────────────────

    /** Fetches live rate-plan prices and attaches them to each room selection. */
    private async _enrichRoomSelections(_hotelId: string, rooms: CreateReservationInput['rooms']): Promise<EnrichedRoomSelection[]> {
        const enriched: EnrichedRoomSelection[] = [];

        for (const selection of rooms) {
            const ratePlan = (await db.ratePlan.findFirst({
                where: {
                    id: selection.ratePlanId,
                    roomTypeId: selection.roomTypeId,
                    isActive: true,
                },
            })) as { priceFactor: string | number } | null;

            if (!ratePlan) {
                throw new AppError(`Rate plan ${selection.ratePlanId} is no longer available for room type ${selection.roomTypeId}`, 409);
            }

            enriched.push({
                ...selection,
                roomPrice: Number(ratePlan.priceFactor) * 100, // priceFactor * base → minor units
            });
        }

        return enriched;
    }

    /** Resolves hotel service names and prices for the requested services. */
    private async _enrichServices(hotelId: string, services: CreateReservationInput['services']): Promise<EnrichedService[]> {
        if (!services || services.length === 0) return [];

        return Promise.all(
            services.map(async (s) => {
                const service = (await db.hotelService.findFirst({
                    where: { id: s.serviceId, hotelId, isActive: true },
                })) as { name: string; price: string | number } | null;

                if (!service) {
                    throw new AppError(`Service ${s.serviceId} not found or unavailable`, 404);
                }

                return {
                    serviceId: s.serviceId,
                    serviceName: service.name,
                    quantity: s.quantity,
                    unitPrice: Number(service.price),
                    totalPrice: Number(service.price) * s.quantity,
                } satisfies EnrichedService;
            }),
        );
    }

    /** Assigns physical room IDs to the reservation's room rows. */
    private async _assignPhysicalRooms(reservationId: string, roomIds: string[]): Promise<void> {
        await db.reservationRoom.updateMany({
            where: { reservationId },
            data: { assignedRoomIds: roomIds },
        });
    }

    /**
     * Increments the reservation total and records each charge as a service entry.
     */
    private async _applyAdditionalCharges(reservationId: string, charges: AdditionalCharge[]): Promise<void> {
        const totalExtra = charges.reduce((sum, c) => sum + c.amount, 0);

        await db.$transaction([
            db.reservation.update({
                where: { id: reservationId },
                data: { totalAmount: { increment: totalExtra } },
            }),
            ...charges.map((c) =>
                db.reservationService.create({
                    data: {
                        reservationId,
                        serviceName: c.description,
                        quantity: 1,
                        unitPrice: c.amount,
                        totalPrice: c.amount,
                    },
                }),
            ),
        ]);
    }

    /** Generates a human-readable booking reference code. */
    private _generateBookingRef(): string {
        const year = new Date().getFullYear();
        const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `BK-${year}-${rand}`;
    }
}

export const reservationService = new ReservationService();
