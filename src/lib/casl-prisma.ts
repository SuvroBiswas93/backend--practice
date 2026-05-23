import {
    accessibleBy,
    createPrismaAbilityFor,
    ParsingQueryError,
    prismaQuery,
    type Model,
    type PrismaQueryOf,
    type WhereInputOf,
} from '@casl/prisma';
import { Prisma } from '@/generated/prisma/client';

export { accessibleBy, ParsingQueryError, prismaQuery };

export const createPrismaAbility = createPrismaAbilityFor<Prisma.TypeMap>();

export type PrismaQuery<T extends Model<Record<string, any>, string> = Model<Record<string, any>, string>> =
    PrismaQueryOf<Prisma.TypeMap, T>;
export type WhereInput<TModelName extends Prisma.ModelName> = WhereInputOf<Prisma.TypeMap, TModelName>;
