# Hotel Module

The Hotel module follows:

```txt
Route -> Controller -> Validation -> Service -> Prisma Database
```

## Prisma Schema

The `Hotel` model is intentionally aligned to this schema:

```txt
HOTEL {
  String id PK
  String slug UK
  String name
  String description
  String addressId FK
  String phone
  String email
  Decimal locationLat
  Decimal locationLng
  String logoUrl
  String faviconUrl
  String templateId FK
  String socialLinksId FK
  String domainId FK
  String subscriptionId FK
  String themeId FK
  DateTime createdAt
  DateTime updatedAt
}
```

Prisma keeps relation arrays such as `rooms`, `events`, `eventHalls`, `facilities`, and `galleries` so other models can still reference hotels.

## Routes

Base prefix: `/api/v1`

```txt
POST   /hotels
GET    /hotels
GET    /hotels/:slug
GET    /hotels/details/:id
PATCH  /hotels/:id
DELETE /hotels/:id
```

## Create Body

All schema fields except `id`, `slug`, `createdAt`, and `updatedAt` are required when creating a hotel. `slug` is generated from `name`.

```json
{
    "name": "Grand Palace Hotel",
    "description": "A luxurious 5-star hotel",
    "addressId": "22222222-2222-4222-8222-222222222222",
    "phone": "+8801700000000",
    "email": "info@grandpalace.com",
    "locationLat": 23.7937,
    "locationLng": 90.4066,
    "logoUrl": "https://cdn.example.com/logo.png",
    "faviconUrl": "https://cdn.example.com/favicon.ico",
    "templateId": "22222222-2222-4222-8222-222222222222",
    "socialLinksId": "22222222-2222-4222-8222-222222222222",
    "domainId": "22222222-2222-4222-8222-222222222222",
    "subscriptionId": "22222222-2222-4222-8222-222222222222",
    "themeId": "22222222-2222-4222-8222-222222222222"
}
```

## Validation

- `name`: 3-160 characters
- `description`: required, max 5000 characters
- FK-style IDs: valid UUID strings
- `phone`: required, max 30 characters
- `email`: valid email
- `locationLat`: -90 to 90
- `locationLng`: -180 to 180
- `logoUrl` and `faviconUrl`: valid URLs
- `search`: optional list query search over `name`, `description`, `email`, and `phone`

## Indexes

```txt
slug unique
templateId
subscriptionId
```
