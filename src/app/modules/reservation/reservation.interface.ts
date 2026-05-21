import type {
  CreateReservationInput,
  UpdateReservationInput,
  CancelReservationInput,
  CheckInInput,
  CheckOutInput,
  ListReservationsQuery,
  RoomSelectionItem,
  AdditionalCharge,
} from './reservation.validation.js';

// Re-export for consumers who import everything from the interface barrel
export type {
  CreateReservationInput,
  UpdateReservationInput,
  CancelReservationInput,
  CheckInInput,
  CheckOutInput,
  ListReservationsQuery,
  AdditionalCharge,
};

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CHECKED_IN = 'CHECKED_IN',
  CHECKED_OUT = 'CHECKED_OUT',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW',
  REFUNDED = 'REFUNDED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  REFUNDED = 'REFUNDED',
  FAILED = 'FAILED',
}

// ─── Status Transition Rules ─────────────────────────────────────────────────

export const VALID_STATUS_TRANSITIONS: Record<ReservationStatus, ReservationStatus[]> = {
  [ReservationStatus.PENDING]: [ReservationStatus.CONFIRMED, ReservationStatus.CANCELLED],
  [ReservationStatus.CONFIRMED]: [ReservationStatus.CHECKED_IN, ReservationStatus.CANCELLED],
  [ReservationStatus.CHECKED_IN]: [ReservationStatus.CHECKED_OUT],
  [ReservationStatus.CHECKED_OUT]: [],
  [ReservationStatus.CANCELLED]: [],
  [ReservationStatus.NO_SHOW]: [],
  [ReservationStatus.REFUNDED]: [],
};

// ─── Service-Internal Enriched Types ─────────────────────────────────────────

/** Room selection after live rate-plan pricing has been resolved from DB. */
export interface EnrichedRoomSelection extends RoomSelectionItem {
  /** Price per room night in currency minor units. */
  roomPrice: number;
}

/** Additional service after name and unit price have been resolved from DB. */
export interface EnrichedService {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// ─── Database Entity Interfaces ───────────────────────────────────────────────

export interface Guest {
  id: string;
  hotelId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality?: string | null;
  passportNumber?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReservationRoom {
  id: string;
  reservationId: string;
  roomTypeId: string;
  ratePlanId: string;
  adults: number;
  children: number;
  quantity: number;
  roomPrice: number;
  assignedRoomIds?: string[] | null;
}

export interface ReservationService {
  id: string;
  reservationId: string;
  serviceId?: string | null;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Payment {
  id: string;
  reservationId: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reservation {
  id: string;
  hotelId: string;
  guestId: string;
  bookingReference: string;
  checkIn: Date;
  checkOut: Date;
  totalNights: number;
  totalAmount: number;
  reservationStatus: ReservationStatus;
  paymentStatus: PaymentStatus;
  source: string;
  notes?: string | null;
  promoCode?: string | null;
  createdBy: string;
  updatedBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Relation Outputs ─────────────────────────────────────────────────────────

export interface ReservationRoomDetail extends ReservationRoom {
  roomType: {
    id: string;
    name: string;
    bedType: string | null;
  };
  ratePlan: {
    id: string;
    name: string;
  };
}

export interface ReservationWithRelations extends Reservation {
  guest: Guest;
  rooms: ReservationRoomDetail[];
  services: ReservationService[];
  payments: Payment[];
}

export interface ReservationListItem {
  id: string;
  hotelId: string;
  bookingReference: string;
  checkIn: Date;
  checkOut: Date;
  totalAmount: number;
  reservationStatus: ReservationStatus;
  source: string;
  createdAt: Date;
  guest: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  rooms: {
    roomType: { name: string };
  }[];
  payments: {
    paymentStatus: PaymentStatus;
    amount: number;
  }[];
}

// ─── Extended Prisma Client Types ─────────────────────────────────────────────
// HMS Reservation models (reservation, guest, reservationRoom, etc.) do not
// exist in the Prisma schema yet. These types allow the service to call them
// with a single `as unknown` cast until the schema migration is applied.

type WhereClause  = Record<string, unknown>;
type DataClause   = Record<string, unknown>;
type IncludeClause = Record<string, unknown>;
type OrderByClause = Record<string, unknown>;

interface FindOptions {
  where?:   WhereClause;
  include?: IncludeClause;
  select?:  Record<string, boolean | IncludeClause>;
  orderBy?: OrderByClause | OrderByClause[];
  skip?:    number;
  take?:    number;
}

interface WriteOptions {
  where?:  WhereClause;
  data?:   DataClause;
  create?: DataClause;
  update?: DataClause;
}

interface ModelOperations {
  findUnique  (args: FindOptions): Promise<unknown>;
  findFirst   (args: FindOptions): Promise<unknown>;
  findMany    (args: FindOptions): Promise<unknown[]>;
  count       (args: { where?: WhereClause }): Promise<unknown>;
  create      (args: { data: DataClause; include?: IncludeClause }): Promise<unknown>;
  createMany  (args: { data: DataClause[] }): Promise<{ count: number }>;
  update      (args: WriteOptions): Promise<unknown>;
  updateMany  (args: WriteOptions): Promise<{ count: number }>;
  upsert      (args: WriteOptions): Promise<unknown>;
}

/** Transaction-scoped client (no nested $transaction). */
export type ReservationTxClient = {
  reservation:      ModelOperations;
  guest:            ModelOperations;
  reservationRoom:  ModelOperations;
  reservationService: ModelOperations;
  payment:          ModelOperations;
  ratePlan:         ModelOperations;
  hotelService:     ModelOperations;
};

/** Full extended Prisma client with both $transaction overloads. */
export interface ReservationDbClient extends ReservationTxClient {
  /** Interactive transaction — rolls back on throw. */
  $transaction<R>(
    fn: (tx: ReservationTxClient) => Promise<R>,
    options?: { isolationLevel?: string; maxWait?: number; timeout?: number },
  ): Promise<R>;
  /** Batch transaction — runs an array of operations atomically. */
  $transaction(operations: Promise<unknown>[]): Promise<unknown[]>;
}
