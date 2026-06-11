import { UserRole } from '@/generated/prisma/enums';
import { seedStaffAssignments } from './user.seed';

export async function staffRelatedModule({ hotels, staffUsers }: { hotels: any[]; staffUsers: any[] }) {
    const staffRoles = [UserRole.HOTEL_MANAGER, UserRole.HOTEL_RECEPTIONIST, UserRole.VIEWER] as const;
    for (const hotel of hotels) {
        for (let i = 0; i < staffUsers.length; i++) {
            const user = staffUsers[i];
            const role = staffRoles[i] ?? UserRole.VIEWER;
            if (user) {
                await seedStaffAssignments(user.id, hotel.id, role);
            }
        }
    }
}
