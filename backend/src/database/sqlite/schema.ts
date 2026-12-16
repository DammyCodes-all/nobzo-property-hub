import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';

export const USER_ROLES = ['USER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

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

export const users = sqliteTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role', { enum: USER_ROLES }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    check('users_role_check', sql`${table.role} IN ('USER', 'ADMIN')`),
  ],
);

export const properties = sqliteTable(
  'properties',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    // Integer kobo; never a float.
    priceMinor: integer('price_minor').notNull(),
    currency: text('currency').notNull().default('NGN'),
    listingType: text('listing_type', { enum: LISTING_TYPES }).notNull(),
    propertyType: text('property_type', {
      enum: PROPERTY_TYPES,
    }).notNull(),
    status: text('status', { enum: PROPERTY_STATUSES })
      .notNull()
      .default('AVAILABLE'),
    bedrooms: integer('bedrooms'),
    bathrooms: integer('bathrooms'),
    areaSqm: integer('area_sqm').notNull(),
    address: text('address').notNull(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    country: text('country').notNull().default('Nigeria'),
    images: text('images', { mode: 'json' }).$type<string[]>().notNull(),
    createdById: text('created_by_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('properties_status_idx').on(table.status),
    index('properties_city_idx').on(table.city),
    index('properties_price_minor_idx').on(table.priceMinor),
    index('properties_created_at_idx').on(table.createdAt),
    check(
      'properties_listing_type_check',
      sql`${table.listingType} IN ('RENT', 'SALE')`,
    ),
    check(
      'properties_property_type_check',
      sql`${table.propertyType} IN ('APARTMENT', 'HOUSE', 'DUPLEX', 'LAND', 'COMMERCIAL')`,
    ),
    check(
      'properties_status_check',
      sql`${table.status} IN ('AVAILABLE', 'RENTED', 'SOLD')`,
    ),
    check('properties_price_positive_check', sql`${table.priceMinor} > 0`),
    check('properties_area_positive_check', sql`${table.areaSqm} > 0`),
    check(
      'properties_bedrooms_non_negative_check',
      sql`${table.bedrooms} IS NULL OR ${table.bedrooms} >= 0`,
    ),
    check(
      'properties_bathrooms_non_negative_check',
      sql`${table.bathrooms} IS NULL OR ${table.bathrooms} >= 0`,
    ),
  ],
);

export type UserRow = typeof users.$inferSelect;
export type PropertyRow = typeof properties.$inferSelect;
