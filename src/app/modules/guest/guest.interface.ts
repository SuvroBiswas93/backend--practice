export interface CreateGuestInput {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    nationality?: string;
    passportNumber?: string;
}

export interface UpdateGuestInput {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    nationality?: string;
    passportNumber?: string;
}

export interface GuestListQuery {
    search?: string;
}
