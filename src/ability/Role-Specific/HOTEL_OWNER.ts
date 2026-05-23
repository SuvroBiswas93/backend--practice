import { Actions } from "../actions";
import { Subjects } from "../subjects";

export default function defineHotelOwnerAbility(can: any, cannot: any, user: any) {
    // Hotel - full control over own hotels
    can(Actions.Manage, Subjects.Hotel, { ownerId: user.id });

    // Room - full control in own hotels
    can(Actions.Manage, Subjects.Room, {
        hotel: { is: { ownerId: user.id } }
    });

    // Booking - full control in own hotels
    can(Actions.Manage, Subjects.Booking, {
        hotel: { is: { ownerId: user.id } }
    });
    can(Actions.Manage, Subjects.EventBooking, {
        hotel: { is: { ownerId: user.id } }
    });
    can(Actions.Manage, Subjects.Event, {
        hotel: { is: { ownerId: user.id } }
    });
    can(Actions.Manage, Subjects.EventHall, {
        hotel: { is: { ownerId: user.id } }
    });
    can(Actions.Manage, Subjects.Facility, {
        hotel: { is: { ownerId: user.id } }
    });

    // Staff - can invite, manage in own hotels
    can(Actions.Manage, Subjects.Staff, {
        hotel: { is: { ownerId: user.id } }
    });
    cannot(Actions.Delete, Subjects.Staff, {
        userId: user.id  // Cannot remove self
    });

    // Theme & Builder
    can(Actions.Manage, Subjects.Theme, {
        hotel: { is: { ownerId: user.id } }
    });

    // Domain
    can(Actions.Manage, Subjects.Domain, {
        hotel: { is: { ownerId: user.id } }
    });

    // Subscription
    can(Actions.Read, Subjects.Subscription, { userId: user.id });
    can(Actions.Update, Subjects.Subscription, { userId: user.id });

    // Coupon
    can(Actions.Manage, Subjects.Coupon, {
        hotel: { is: { ownerId: user.id } }
    });

    // Analytics
    can(Actions.Manage, Subjects.Analytics, {
        hotel: { is: { ownerId: user.id } }
    });
    can(Actions.Export, Subjects.Analytics, {
        hotel: { is: { ownerId: user.id } }
    });

    // Media
    can(Actions.Manage, Subjects.Media, {
        hotel: { is: { ownerId: user.id } }
    });

    // Settings
    can(Actions.Manage, Subjects.Settings, {
        hotel: { is: { ownerId: user.id } }
    });

    // Audit Log - read only for own hotel
    can(Actions.Read, Subjects.AuditLog, {
        hotel: { is: { ownerId: user.id } }
    });

    // Plan-gated features (checked at runtime)
    if (user.planTier === 'STARTER') {
        cannot(Actions.Export, Subjects.Analytics);
        cannot(Actions.Manage, Subjects.Domain);
        cannot(Actions.Invite, Subjects.Staff); // Only 1 staff (self)
    }

    if (user.planTier === 'PRO') {
        can(Actions.Export, Subjects.Analytics); // 90-day only
        can(Actions.Manage, Subjects.Domain);
        can(Actions.Invite, Subjects.Staff); // Max 3
    }

    if (user.planTier === 'ENTERPRISE') {
        can(Actions.Export, Subjects.Analytics); // Unlimited
        can(Actions.Manage, Subjects.Domain);
        can(Actions.Invite, Subjects.Staff); // Unlimited
    }
}
