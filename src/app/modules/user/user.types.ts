export type UserRole = 'SUPER_ADMIN' | 'HOTEL_OWNER' | 'ADMIN' | 'VIEWER' | 'RECEPTIONIST';
export type PlanTier = 'STARTER' | 'PRO' | 'ENTERPRISE';

export interface UserContext {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    planTier: PlanTier;
    isEmailVerified: boolean;
    isActive: boolean;
    avatarUrl: string | null;
    hotelId?: string;           // Hotel owner এর জন্য
    hotelOwnerId?: string;      // Staff member এর জন্য
    staffRole?: 'ADMIN' | 'VIEWER' | 'RECEPTIONIST';
    staffStatus?: 'PENDING' | 'ACTIVE' | 'REVOKED';
    permissions?: Record<string, string[]>;  // Custom permissions
    planLimits?: {
        maxRooms: number;
        maxPhotosPerRoom: number;
        maxStaff: number;
        features: Record<string, boolean>;
    };
}
