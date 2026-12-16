export const LISTING_TYPES = ['RENT', 'SALE'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];

export const PROPERTY_TYPES = [
  'APARTMENT',
  'HOUSE',
  'DUPLEX',
  'LAND',
  'COMMERCIAL',
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_STATUSES = ['AVAILABLE', 'RENTED', 'SOLD'] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const PROPERTY_SORTS = ['newest', 'price_asc', 'price_desc'] as const;
export type PropertySort = (typeof PROPERTY_SORTS)[number];

/**
 * Flat domain record as stored. The service maps this to the nested
 * `location` API shape; `createdById` is never exposed.
 */
export interface PropertyRecord {
  id: string;
  title: string;
  description: string;
  priceMinor: number;
  currency: string;
  listingType: ListingType;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number;
  address: string;
  city: string;
  state: string;
  country: string;
  images: string[];
  createdById: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertyFilters {
  page: number;
  limit: number;
  q?: string;
  city?: string;
  propertyType?: PropertyType;
  status?: PropertyStatus;
  sort: PropertySort;
}

export interface CreatePropertyData {
  title: string;
  description: string;
  priceMinor: number;
  currency: string;
  listingType: ListingType;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number;
  address: string;
  city: string;
  state: string;
  country: string;
  images: string[];
  createdById: string | null;
}

export type UpdatePropertyData = Partial<
  Omit<CreatePropertyData, 'createdById'>
>;

export interface PaginatedProperties {
  items: PropertyRecord[];
  total: number;
}

export interface PropertyLocation {
  address: string;
  city: string;
  state: string;
  country: string;
}

/** API response shape (docs/api.md). Timestamps are ISO strings. */
export interface PropertyResponse {
  id: string;
  title: string;
  description: string;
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
