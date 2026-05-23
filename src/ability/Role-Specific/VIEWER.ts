import { Actions } from "../actions";
import { Subjects } from "../subjects";

export default function defineViewerAbility(can: any, cannot: any, user: any) {
    const hotelId = user.staff?.hotelId;

    if (!hotelId) return;

    // Read-only access to most things
    can(Actions.Read, Subjects.Hotel, { id: hotelId });
    can(Actions.Read, Subjects.Room, { hotelId });
    can(Actions.Read, Subjects.Booking, { hotelId });
    can(Actions.Read, Subjects.EventBooking, { hotelId });
    can(Actions.Read, Subjects.Event, { hotelId });
    can(Actions.Read, Subjects.EventHall, { hotelId });
    can(Actions.Read, Subjects.Facility, { hotelId });
    can(Actions.Read, Subjects.Theme, { hotelId });
    can(Actions.Read, Subjects.Media, { hotelId });
    can(Actions.Read, Subjects.Analytics, { hotelId });

    // Cannot modify anything
    cannot(Actions.Create, Subjects.All);
    cannot(Actions.Update, Subjects.All);
    cannot(Actions.Delete, Subjects.All);
    cannot(Actions.Publish, Subjects.All);
    cannot(Actions.Cancel, Subjects.Booking);
}
