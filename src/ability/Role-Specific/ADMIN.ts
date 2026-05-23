import { Actions } from "../actions";
import { Subjects } from "../subjects";

export default function defineAdminAbility(can: any, cannot: any, user: any) {
    const hotelId = user.staff?.hotelId;

    if (!hotelId) return; // Not assigned to any hotel

    // Hotel - read only
    can(Actions.Read, Subjects.Hotel, { id: hotelId });
    can(Actions.Update, Subjects.Hotel, { id: hotelId }); // Limited fields

    // Room - full control
    can(Actions.Manage, Subjects.Room, { hotelId });

    // Booking - full control
    can(Actions.Manage, Subjects.Booking, { hotelId });
    can(Actions.Manage, Subjects.EventBooking, { hotelId });
    can(Actions.Manage, Subjects.Event, { hotelId });
    can(Actions.Manage, Subjects.EventHall, { hotelId });
    can(Actions.Manage, Subjects.Facility, { hotelId });

    // Staff - read only (cannot invite/remove)
    can(Actions.Read, Subjects.Staff, { hotelId });

    // Theme - read and update
    can(Actions.Read, Subjects.Theme, { hotelId });
    can(Actions.Update, Subjects.Theme, { hotelId });

    // Coupon - manage
    can(Actions.Manage, Subjects.Coupon, { hotelId });

    // Analytics - read only
    can(Actions.Read, Subjects.Analytics, { hotelId });

    // Media - manage
    can(Actions.Manage, Subjects.Media, { hotelId });

    // Settings - read only
    can(Actions.Read, Subjects.Settings, { hotelId });

    // Cannot access subscription/billing
    cannot(Actions.Read, Subjects.Subscription);
    cannot(Actions.Read, Subjects.Domain);
    cannot(Actions.Export, Subjects.Analytics);
    cannot(Actions.Transfer, Subjects.Hotel);
}
