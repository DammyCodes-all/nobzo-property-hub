# API Contract

Base URL: `http://localhost:3000/api/v1`
Interactive docs: `http://localhost:3000/docs` (Swagger UI)
OpenAPI JSON: `http://localhost:3000/docs-json`

This document says what the API promises. Swagger shows the same thing live once the backend is running. If one changes, update the other so they match.

## Authentication

Protected routes require:

```http
Authorization: Bearer <accessToken>
```

Tokens are JWTs (signed login tokens) using HS256 signing. They are valid for 1 hour. There are no refresh tokens in this version.

## What responses look like

Every response uses the same outer shape (sometimes called an envelope). Success puts the result under `data`. Errors always carry the same fields. Nothing else leaks out.

### Success

Single resource:

```json
{ "data": { "id": "..." } }
```

List:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 24,
    "totalPages": 2,
    "hasNextPage": true
  }
}
```

### Error

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": ["priceMinor must be a positive number"],
  "path": "/api/v1/properties",
  "timestamp": "2026-12-16T10:00:00.000Z",
  "requestId": "5c1f0e4a-..."
}
```

`details` is optional. It appears on validation errors, where it lists what was wrong. Stack traces and database errors are never returned.

## Status codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Created (register, create property) |
| `204` | Deleted |
| `400` | Validation failed, or the request was badly formed |
| `401` | Missing, invalid, or expired token |
| `403` | Authenticated but not allowed |
| `404` | Resource not found |
| `409` | Conflict (duplicate email) |
| `429` | Rate limited |
| `500` | Unexpected server error |

## Auth endpoints

### `POST /auth/register`

Public. Creates a `USER`. Rate-limited.

```json
{
  "name": "Ada Okafor",
  "email": "ada@example.com",
  "password": "correct horse battery staple"
}
```

`201`:

```json
{
  "data": {
    "accessToken": "eyJ...",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": "uuid",
      "name": "Ada Okafor",
      "email": "ada@example.com",
      "role": "USER",
      "createdAt": "2026-12-16T10:00:00.000Z"
    }
  }
}
```

Rules: name 2 to 120 characters, a valid email, password 8 to 128 characters. A signup request cannot set its own role. The server always makes a `USER`.

### `POST /auth/login`

Public. Rate-limited.

```json
{ "email": "ada@example.com", "password": "correct horse battery staple" }
```

`200` returns the same shape as register. A wrong email or password returns `401` with `"Invalid email or password"`. The message never says which half was wrong.

### `GET /auth/me`

Authenticated. Returns the current user:

```json
{
  "data": {
    "id": "uuid",
    "name": "Ada Okafor",
    "email": "ada@example.com",
    "role": "USER",
    "createdAt": "2026-12-16T10:00:00.000Z"
  }
}
```

## Property endpoints

### Property shape

```json
{
  "id": "uuid",
  "title": "4-Bedroom Duplex in Lekki Phase 1",
  "description": "A bright, recently renovated duplex...",
  "priceMinor": 25000000000,
  "currency": "NGN",
  "listingType": "SALE",
  "propertyType": "DUPLEX",
  "status": "AVAILABLE",
  "bedrooms": 4,
  "bathrooms": 5,
  "areaSqm": 420,
  "location": {
    "address": "12 Admiralty Way",
    "city": "Lagos",
    "state": "Lagos",
    "country": "Nigeria"
  },
  "images": ["https://images.unsplash.com/..."],
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

`priceMinor` is in kobo (100 kobo makes ₦1). ₦250,000,000 is `25000000000`. The mobile app turns that number back into a naira price. The API never sends a ready-made display string. `bedrooms` and `bathrooms` can be `null` (empty) for land or commercial properties, where beds and baths do not apply.

### `GET /properties`

Public. By default this returns every property, available or not. Clients ask for one kind with filters, for example `status=AVAILABLE`. The mobile app always asks for available ones.

Query parameters:

| Parameter | Type | Default | Notes |
|---|---|---|---|
| `page` | integer | `1` | ≥ 1 |
| `limit` | integer | `12` | 1–50 |
| `q` | string | — | Matches title, address, or city |
| `city` | string | — | Whole city name, letter case does not matter |
| `propertyType` | enum | — | `APARTMENT`, `HOUSE`, `DUPLEX`, `LAND`, `COMMERCIAL` |
| `status` | enum | — | `AVAILABLE`, `RENTED`, `SOLD` |
| `sort` | enum | `newest` | `newest`, `price_asc`, `price_desc` |

Unknown query parameters are rejected with `400`, so a spelling mistake in a parameter name fails loudly instead of being silently ignored. The mobile listing screen sends `status=AVAILABLE`.

### `GET /properties/:id`

Public. `404` if the property does not exist. An id that is not a UUID gives `400` instead.

### `POST /properties`

`ADMIN` only.

```json
{
  "title": "4-Bedroom Duplex in Lekki Phase 1",
  "description": "A bright, recently renovated duplex...",
  "priceMinor": 25000000000,
  "currency": "NGN",
  "listingType": "SALE",
  "propertyType": "DUPLEX",
  "status": "AVAILABLE",
  "bedrooms": 4,
  "bathrooms": 5,
  "areaSqm": 420,
  "location": {
    "address": "12 Admiralty Way",
    "city": "Lagos",
    "state": "Lagos",
    "country": "Nigeria"
  },
  "images": ["https://images.unsplash.com/..."]
}
```

`201` returns the created property. Checks before saving: title 3 to 160 characters, description 20 to 5000, price must be positive, area must be positive, and 1 to 10 valid image links.

### `PATCH /properties/:id`

`ADMIN` only. Same fields as create, and every field is optional. At least one field must be sent. `200` returns the updated property. `404` if it does not exist.

### `DELETE /properties/:id`

`ADMIN` only. `204` on success; `404` if missing.

## Health

### `GET /health`

Public. Pings the database and reports whether it answered.

```json
{ "data": { "status": "ok", "database": "up", "uptime": 123.45, "timestamp": "..." } }
```

If the database cannot be reached, the API answers `503` with `"database": "down"`.

## Authorization matrix

| Endpoint | Public | USER | ADMIN |
|---|---|---|---|
| `POST /auth/register` | ✓ | ✓ | ✓ |
| `POST /auth/login` | ✓ | ✓ | ✓ |
| `GET /auth/me` | — | ✓ | ✓ |
| `GET /properties` | ✓ | ✓ | ✓ |
| `GET /properties/:id` | ✓ | ✓ | ✓ |
| `POST /properties` | — | — | ✓ |
| `PATCH /properties/:id` | — | — | ✓ |
| `DELETE /properties/:id` | — | — | ✓ |
| `GET /health` | ✓ | ✓ | ✓ |

## curl examples

```bash
# register
curl -s -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada Okafor","email":"ada@example.com","password":"correct horse battery staple"}'

# login
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@nobzo.test","password":"Admin123!"}' | jq -r '.data.accessToken')

# list available properties
curl -s 'http://localhost:3000/api/v1/properties?status=AVAILABLE&limit=5'

# create as admin
curl -s -X POST http://localhost:3000/api/v1/properties \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d @property.json
```

## Rate limits

- Global: generous default (for example 100 requests/minute).
- `POST /auth/login`: 5 requests/minute per IP.
- `POST /auth/register`: 3 requests/minute per IP.

These limits live in the backend settings and are shown in Swagger.
