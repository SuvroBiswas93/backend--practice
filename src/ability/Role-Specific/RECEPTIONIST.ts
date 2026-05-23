import { Actions } from "../actions";
import { Subjects } from "../subjects";

export default function defineReceptionistAbility(can: any, cannot: any, user: any) {
    const hotelId = user.staff?.hotelId;

    if (!hotelId) return;

    // Hotel - read only
    can(Actions.Read, Subjects.Hotel, { id: hotelId });

    // Room - read only
    can(Actions.Read, Subjects.Room, { hotelId });

    // Booking - read and create (cannot cancel without approval)
    can(Actions.Read, Subjects.Booking, { hotelId });
    can(Actions.Create, Subjects.Booking, { hotelId });
    can(Actions.Update, Subjects.Booking, { hotelId }); // Limited fields
    can(Actions.Read, Subjects.EventBooking, { hotelId });
    can(Actions.Create, Subjects.EventBooking, { hotelId });
    can(Actions.Update, Subjects.EventBooking, { hotelId });
    can(Actions.Read, Subjects.Event, { hotelId });
    can(Actions.Read, Subjects.EventHall, { hotelId });
    can(Actions.Read, Subjects.Facility, { hotelId });

    // Cannot delete bookings
    cannot(Actions.Delete, Subjects.Booking);
    cannot(Actions.Cancel, Subjects.Booking); // Needs admin/owner

    // Read-only for guest info
    can(Actions.Read, Subjects.User, {
        eventBookings: { some: { hotelId } }
    });
}
