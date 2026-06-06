const mockPrisma = {
    templates: {
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
    },
};

jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}));

const { deleteTemplateById, getAllTemplatesFromDB } = require('../../../src/app/modules/template/template.service');

describe('template service', () => {
    const templateId = '11111111-1111-4111-8111-111111111111';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('throws when deleting a missing template', async () => {
        mockPrisma.templates.findUnique.mockResolvedValue(null);

        await expect(deleteTemplateById(templateId)).rejects.toThrow('Template not found');
        expect(mockPrisma.templates.update).not.toHaveBeenCalled();
    });

    it('throws when deleting an already deleted template', async () => {
        mockPrisma.templates.findUnique.mockResolvedValue({
            id: templateId,
            deletedAt: new Date('2026-05-23T00:00:00.000Z'),
        });

        await expect(deleteTemplateById(templateId)).rejects.toThrow('Template already deleted');
        expect(mockPrisma.templates.update).not.toHaveBeenCalled();
    });

    it('soft deletes an active template', async () => {
        mockPrisma.templates.findUnique.mockResolvedValue({
            id: templateId,
            deletedAt: null,
        });
        mockPrisma.templates.update.mockImplementation(async ({ data }) => ({
            id: templateId,
            status: data.status,
            deletedAt: data.deletedAt,
        }));

        const result = await deleteTemplateById(templateId);

        expect(mockPrisma.templates.update).toHaveBeenCalledWith({
            where: { id: templateId },
            data: expect.objectContaining({
                status: 'DELETED',
                deletedAt: expect.any(Date),
            }),
        });
        expect(result.status).toBe('DELETED');
    });

    it('filters deleted templates by default in list query', async () => {
        mockPrisma.templates.findMany.mockResolvedValue([]);
        mockPrisma.templates.count.mockResolvedValue(0);

        await getAllTemplatesFromDB({
            page: 1,
            limit: 10,
            includeDeleted: false,
            sortBy: 'createdAt',
            sortOrder: 'desc',
        });

        const expectedWhere = expect.objectContaining({
            deletedAt: null,
        });

        expect(mockPrisma.templates.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expectedWhere,
            }),
        );
        expect(mockPrisma.templates.count).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expectedWhere,
            }),
        );
    });

    it('applies search filter to template name', async () => {
        mockPrisma.templates.findMany.mockResolvedValue([]);
        mockPrisma.templates.count.mockResolvedValue(0);

        await getAllTemplatesFromDB({
            page: 1,
            limit: 10,
            includeDeleted: true,
            search: 'lux',
            sortBy: 'templateName',
            sortOrder: 'asc',
        });

        expect(mockPrisma.templates.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    templateName: {
                        contains: 'lux',
                        mode: 'insensitive',
                    },
                }),
            }),
        );
    });
});
