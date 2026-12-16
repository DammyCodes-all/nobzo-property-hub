// Typed API client for the public read endpoints (docs/api.md).
// The mobile app is read-only in v1 — no auth endpoints are used here.

export type ListingType = 'RENT' | 'SALE';
export type PropertyType = 'APARTMENT' | 'HOUSE' | 'DUPLEX' | 'LAND' | 'COMMERCIAL';
export type PropertyStatus = 'AVAILABLE' | 'RENTED' | 'SOLD';

export interface PropertyLocation {
  address: string;
  city: string;
  state: string;
  country: string;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  /** Integer minor units (kobo). ₦250,000,000 is 25000000000. Format with formatPrice. */
  priceMinor: number;
  currency: string;
  listingType: ListingType;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number;
  location: PropertyLocation;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface ListPropertiesResult {
  items: Property[];
  meta: PaginationMeta;
}

export interface ListPropertiesParams {
  page?: number;
  limit?: number;
  q?: string;
  city?: string;
  propertyType?: PropertyType;
  status?: PropertyStatus;
  sort?: 'newest' | 'price_asc' | 'price_desc';
}

interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  path?: string;
  timestamp?: string;
  requestId?: string;
}

/** Mirrors the API error envelope (docs/api.md). statusCode 0 = network failure. */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly details?: string[];
  readonly requestId?: string;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiError';
    this.statusCode = body.statusCode;
    this.error = body.error;
    this.details = body.details;
    this.requestId = body.requestId;
  }
}

const baseUrl = (
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1'
).replace(/\/+$/, '');

async function fetchJson(path: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ApiError({
      statusCode: 0,
      error: 'Network Error',
      message: 'Could not reach the server. Check your connection and try again.',
    });
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const body = (payload ?? {}) as Partial<ApiErrorBody>;
    throw new ApiError({
      statusCode: body.statusCode ?? response.status,
      error: body.error ?? 'Error',
      message: body.message ?? 'Something went wrong. Please try again.',
      details: body.details,
      requestId: body.requestId,
    });
  }

  return payload;
}

function unexpectedResponse(status = 200): ApiError {
  return new ApiError({
    statusCode: status,
    error: 'Error',
    message: 'Unexpected response from the server.',
  });
}

export async function listProperties(
  params: ListPropertiesParams = {},
): Promise<ListPropertiesResult> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      query.set(key, String(value));
    }
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const payload = await fetchJson(`/properties${suffix}`);
  const envelope = payload as { data?: unknown; meta?: PaginationMeta } | null;
  if (!envelope || !Array.isArray(envelope.data) || !envelope.meta) {
    throw unexpectedResponse();
  }
  return { items: envelope.data as Property[], meta: envelope.meta };
}

export async function getProperty(id: string): Promise<Property> {
  const payload = await fetchJson(`/properties/${encodeURIComponent(id)}`);
  const envelope = payload as { data?: Property } | null;
  if (!envelope?.data) {
    throw unexpectedResponse();
  }
  return envelope.data;
}
