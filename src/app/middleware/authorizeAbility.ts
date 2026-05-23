import type { NextFunction, Request, Response } from 'express';
import type { Prisma } from '@/generated/prisma/client';
import { defineAbilityFor, type AppAbility } from '@/ability/ability.factory';
import { Actions } from '@/ability/actions';
import { Subjects, type AppSubject } from '@/ability/subjects';
import { accessibleBy, type WhereInput } from '@/lib/casl-prisma';
import { ForbiddenError, UnauthorizedError } from '@/app/utils/errors/api-error';

type SubjectResolver = (req: Request) => Record<string, unknown> | Promise<Record<string, unknown>>;

export function attachAbility(req: Request, _res: Response, next: NextFunction): void {
    req.ability = defineAbilityFor(req.user);
    next();
}

export function getRequestAbility(req: Request): AppAbility {
    if (!req.user) {
        throw new UnauthorizedError('Authentication required');
    }

    return req.ability ?? defineAbilityFor(req.user);
}

export function requireAbility(
    action: Actions,
    subjectName: AppSubject,
    resolveSubject?: SubjectResolver,
) {
    return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
        try {
            const ability = getRequestAbility(req);
            const target = resolveSubject
                ? Subjects(subjectName, await resolveSubject(req))
                : subjectName;

            if (!ability.can(action, target as AppSubject)) {
                throw new ForbiddenError('Forbidden: insufficient permissions');
            }

            next();
        } catch (error) {
            next(error);
        }
    };
}

export function accessibleWhere<TModelName extends Prisma.ModelName>(
    ability: AppAbility,
    subjectName: TModelName,
    action: Actions = Actions.Read,
): WhereInput<TModelName> {
    try {
        return accessibleBy(ability, action)[subjectName] as WhereInput<TModelName>;
    } catch {
        throw new ForbiddenError('Forbidden: no accessible records');
    }
}
