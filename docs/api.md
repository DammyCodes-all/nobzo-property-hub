# API Contract

Base URL: `http://localhost:3000/api/v1`
Interactive docs: `http://localhost:3000/docs` (Swagger UI)
OpenAPI JSON: `http://localhost:3000/docs-json`

This document is the contract. Swagger is the source of truth once the backend exists; keep both in sync.

## Authentication

Protected routes require:

```http
Authorization: Bearer <accessToken>
```

Tokens are HS256 JWTs, valid for 1 hour. There are no refresh tokens in v1.

## Response envelopes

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

`details` is optional and appears for validation errors. Stack traces and database errors are never returned.

## Status codes

| Code | Meaning |
|---|---|
| `200` | Success |
| `201` | Created (register, create property) |
| `204` | Deleted |
| `400` | Validation or malformed request |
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

Rules: name 2–120, valid email, password 8–128. Role is never accepted from the client.

### `POST /auth/login`

Public. Rate-limited.

```json
{ "email": "ada@example.com", "password": "correct horse battery staple" }
```

`200` returns the same shape as register. Invalid credentials return `401` with `"Invalid email or password"`.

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

`priceMinor` is in kobo. ₦250,000,000 is `25000000000`. The mobile client formats it; the API does not return a display string. `bedrooms` and `bathrooms` can be `null` for land or commercial properties.

### `GET /properties`

Public. Returns available and unavailable properties; clients filter with `status`.

Query parameters:

| Parameter | Type | Default | Notes |
|---|---|---|---|
| `page` | integer | `1` | ≥ 1 |
| `limit` | integer | `12` | 1–50 |
| `q` | string | — | Matches title, address, or city |
| `city` | string | — | Exact-ish match, case-insensitive |
| `propertyType` | enum | — | `APARTMENT`, `HOUSE`, `DUPLEX`, `LAND`, `COMMERCIAL` |
| `status` | enum | — | `AVAILABLE`, `RENTED`, `SOLD` |
| `sort` | enum | `newest` | `newest`, `price_asc`, `price_desc` |

Unknown query parameters are rejected. The mobile listing screen sends `status=AVAILABLE`.

### `GET /properties/:id`

Public. `404` if the property does not exist. Invalid UUID → `400`.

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

`201` returns the created property. Validation: title 3–160, description 20–5000, price positive, area positive, 1–10 valid URLs.

### `PATCH /properties/:id`

`ADMIN` only. Same fields, all optional. At least one field must be present. `200` returns the updated property; `404` if missing.

### `DELETE /properties/:id`

`ADMIN` only. `204` on success; `404` if missing.

## Health

### `GET /health`

Public. Checks the database.

```json
{ "data": { "status": "ok", "database": "up", "uptime": 123.45, "timestamp": "..." } }
```

If the database is unreachable, `503` with `"database": "down"`.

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

Exact values are configured in Phase 2 and documented in Swagger.
