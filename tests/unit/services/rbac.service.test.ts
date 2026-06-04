import type { TPrisma } from '@db';
import { getUserPermissions } from '@/services/rbac.service';

const mockFindMany = jest.fn();

const mockPrisma = {
    userRoleAssignment: { findMany: mockFindMany },
} as unknown as TPrisma;

describe('getUserPermissions', () => {
    beforeEach(() => {
        mockFindMany.mockReset();
    });

    it('loads hotel-scoped and global assignments when hotelId is provided', async () => {
        mockFindMany.mockResolvedValue([]);

        await getUserPermissions(mockPrisma, 'user-1', 'hotel-1');

        expect(mockFindMany).toHaveBeenCalledWith({
            where: {
                userId: 'user-1',
                OR: [{ hotelId: 'hotel-1' }, { hotelId: null }],
            },
            include: { role: { include: { permissions: true } } },
        });
    });

    it('loads all assignments when hotelId is omitted', async () => {
        mockFindMany.mockResolvedValue([]);

        await getUserPermissions(mockPrisma, 'user-1');

        expect(mockFindMany).toHaveBeenCalledWith({
            where: { userId: 'user-1' },
            include: { role: { include: { permissions: true } } },
        });
    });

    it('returns deduplicated permission names', async () => {
        mockFindMany.mockResolvedValue([{ role: { permissions: [{ name: 'READ_HOTEL' }, { name: 'UPDATE_HOTEL' }] } }, { role: { permissions: [{ name: 'READ_HOTEL' }] } }]);

        const perms = await getUserPermissions(mockPrisma, 'user-1', 'hotel-1');

        expect(perms).toEqual(['READ_HOTEL', 'UPDATE_HOTEL']);
    });
});
