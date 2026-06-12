export interface CurrencyListQuery {
    page?: number;
    limit?: number;
    search?: string;
}

export interface CreateCurrencyInput {
    hotelId: string;
    currencyType: string;
    currency: string;
}

export interface UpdateCurrencyInput {
    currencyType?: string;
    currency?: string;
}
