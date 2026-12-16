// Typed API client (docs/api.md).
// Public reads need no token; admin writes send the Bearer token set by the
// auth session (src/lib/auth.tsx) via setAccessToken.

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

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/** Body for POST /properties. `priceMinor` is integer kobo (₦ × 100). */
export interface CreatePropertyInput {
  title: string;
  description: string;
  priceMinor: number;
  currency?: string;
  listingType: ListingType;
  propertyType: PropertyType;
  status?: PropertyStatus;
  bedrooms?: number | null;
  bathrooms?: number | null;
  areaSqm: number;
  location: PropertyLocation;
  images: string[];
}

/** Body for PATCH /properties/:id — same fields, all optional. */
export type UpdatePropertyInput = Partial<CreatePropertyInput>;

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

// The signed-in user's token, held in memory for requests. The auth session
// (src/lib/auth.tsx) owns persistence and calls these on sign-in/out.
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

async function fetchJson(path: string, options: RequestOptions = {}): Promise<unknown> {
  const { method = 'GET', body } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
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

function parseAuthResponse(payload: unknown): AuthResponse {
  const envelope = payload as { data?: AuthResponse } | null;
  if (!envelope?.data?.accessToken || !envelope.data.user) {
    throw unexpectedResponse();
  }
  return envelope.data;
}

/** Creates a normal (USER) account. Admins are seeded, never self-registered. */
export async function register(input: RegisterInput): Promise<AuthResponse> {
  const payload = await fetchJson('/auth/register', { method: 'POST', body: input });
  return parseAuthResponse(payload);
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const payload = await fetchJson('/auth/login', { method: 'POST', body: input });
  return parseAuthResponse(payload);
}

/** Returns the signed-in user for the current token. */
export async function getMe(): Promise<User> {
  const payload = await fetchJson('/auth/me');
  const envelope = payload as { data?: User } | null;
  if (!envelope?.data) {
    throw unexpectedResponse();
  }
  return envelope.data;
}

/** ADMIN only — the server returns 403 for normal users. */
export async function createProperty(input: CreatePropertyInput): Promise<Property> {
  const payload = await fetchJson('/properties', { method: 'POST', body: input });
  const envelope = payload as { data?: Property } | null;
  if (!envelope?.data) {
    throw unexpectedResponse();
  }
  return envelope.data;
}

/** ADMIN only. */
export async function updateProperty(
  id: string,
  input: UpdatePropertyInput,
): Promise<Property> {
  const payload = await fetchJson(`/properties/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  });
  const envelope = payload as { data?: Property } | null;
  if (!envelope?.data) {
    throw unexpectedResponse();
  }
  return envelope.data;
}

/** ADMIN only. */
export async function deleteProperty(id: string): Promise<void> {
  await fetchJson(`/properties/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
