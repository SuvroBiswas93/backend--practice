# Event Hall Module

The Event Hall module follows:

```txt
Route -> Controller -> Validation -> Service -> Prisma Database
```

## Prisma Schema

The `EventHall` model is intentionally aligned to this schema:

```txt
EVENT_HALL {
  String id PK
  String hotelId FK
  String name
  String slug
  Int capacity
  String[] supportedEventTypes
  String[] facilities
  String[] images
  String priceName
  Enum priceType
  Json pricing
  Date availabilityDate
  Enum availabilityStatus
  DateTime createdAt
  DateTime updatedAt
}
```

Prisma also keeps the `hotel` and `events` relations needed by the rest of the backend.

## Routes

Base prefix: `/api/v1`

```txt
POST   /event-halls
GET    /event-halls
GET    /event-halls/:slug
GET    /event-halls/:id/availability
PATCH  /event-halls/:id
DELETE /event-halls/:id
```

## Create Body

Required fields:

```txt
hotelId
name
capacity
supportedEventTypes
priceName
priceType
pricing
availabilityDate
```

Optional fields:

```txt
facilities
images
availabilityStatus
```

Example:

```json
{
    "hotelId": "11111111-1111-4111-8111-111111111111",
    "name": "Grand Ballroom",
    "capacity": 500,
    "supportedEventTypes": ["WEDDING", "CORPORATE", "CONFERENCE"],
    "facilities": ["Stage", "Projector", "SoundSystem"],
    "images": ["https://example.com/hall.jpg"],
    "priceName": "Full day package",
    "priceType": "PER_DAY",
    "pricing": {
        "basePrice": 1000,
        "perDayPrice": 5000,
        "currency": "USD"
    },
    "availabilityDate": "2026-06-10",
    "availabilityStatus": "AVAILABLE"
}
```

## Validation

- `hotelId`: valid UUID and must point to an existing hotel
- `name`: 3-160 characters
- `capacity`: positive integer
- `supportedEventTypes`: at least one valid event type
- `priceName`: required
- `priceType`: `FREE`, `PER_HOUR`, `PER_SLOT`, or `PER_DAY`
- `pricing`: required JSON object; numeric values cannot be negative
- `availabilityDate`: required date
- `availabilityStatus`: `AVAILABLE`, `MAINTENANCE`, or `CLOSED`

## Indexes

```txt
(hotelId, slug) unique
hotelId
availabilityStatus
```
