import { Actions } from "../actions";
import { Subjects } from "../subjects";

export default function defineSuperAdminAbility(can: any, cannot: any, user: any) {
    can(Actions.Manage, Subjects.All);
    cannot(Actions.Delete, Subjects.User, { id: user.id });
}
