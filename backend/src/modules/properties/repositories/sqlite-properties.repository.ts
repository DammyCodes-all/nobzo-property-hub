import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';
import { and, asc, count, desc, eq, or, sql, type SQL } from 'drizzle-orm';

import { DATABASE_TOKEN } from '../../../database/database.constants';
import type { DatabaseClient } from '../../../database/sqlite/client';
import { properties } from '../../../database/sqlite/schema';
import type { PropertiesRepository } from '../properties-repository.interface';
import type {
  CreatePropertyData,
  PaginatedProperties,
  PropertyFilters,
  PropertyRecord,
  UpdatePropertyData,
} from '../properties.types';

type PropertyRow = typeof properties.$inferSelect;

function toRecord(row: PropertyRow): PropertyRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priceMinor: row.priceMinor,
    currency: row.currency,
    listingType: row.listingType,
    propertyType: row.propertyType,
    status: row.status,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    areaSqm: row.areaSqm,
    address: row.address,
    city: row.city,
    state: row.state,
    country: row.country,
    images: [...row.images],
    createdById: row.createdById,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * Escape LIKE wildcards so user input is matched literally.
 * Uses '!' as the escape character (see ESCAPE '!' below) to avoid
 * backslash-escaping pitfalls in SQL string literals.
 */
function escapeLikePattern(value: string): string {
  return value.replace(/!/g, '!!').replace(/%/g, '!%').replace(/_/g, '!_');
}

@Injectable()
export class SqlitePropertiesRepository implements PropertiesRepository {
  constructor(
    @Inject(DATABASE_TOKEN) private readonly db: DatabaseClient,
  ) {}

  async findMany(filters: PropertyFilters): Promise<PaginatedProperties> {
    const conditions: SQL[] = [];

    const q = filters.q?.trim();
    if (q) {
      const pattern = `%${escapeLikePattern(q)}%`;
      const likeTitle = sql`${properties.title} LIKE ${pattern} ESCAPE '!'`;
      const likeAddress = sql`${properties.address} LIKE ${pattern} ESCAPE '!'`;
      const likeCity = sql`${properties.city} LIKE ${pattern} ESCAPE '!'`;
      const qCondition = or(likeTitle, likeAddress, likeCity);
      if (qCondition) conditions.push(qCondition);
    }

    const city = filters.city?.trim();
    if (city) {
      conditions.push(
        sql`LOWER(${properties.city}) = LOWER(${city})`,
      );
    }

    if (filters.propertyType) {
      conditions.push(eq(properties.propertyType, filters.propertyType));
    }

    if (filters.status) {
      conditions.push(eq(properties.status, filters.status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const totalRow = this.db
      .select({ value: count() })
      .from(properties)
      .where(whereClause)
      .get();
    const total = totalRow?.value ?? 0;

    const orderBy =
      filters.sort === 'price_asc'
        ? [asc(properties.priceMinor), desc(properties.createdAt)]
        : filters.sort === 'price_desc'
          ? [desc(properties.priceMinor), desc(properties.createdAt)]
          : [desc(properties.createdAt), desc(properties.id)];

    const offset = (filters.page - 1) * filters.limit;
    const rows = this.db
      .select()
      .from(properties)
      .where(whereClause)
      .orderBy(...orderBy)
      .limit(filters.limit)
      .offset(offset)
      .all();

    return { items: rows.map(toRecord), total };
  }

  async findById(id: string): Promise<PropertyRecord | null> {
    const row = this.db
      .select()
      .from(properties)
      .where(eq(properties.id, id))
      .get();
    return row ? toRecord(row) : null;
  }

  async create(input: CreatePropertyData): Promise<PropertyRecord> {
    const now = new Date();
    const row = this.db
      .insert(properties)
      .values({
        id: randomUUID(),
        title: input.title,
        description: input.description,
        priceMinor: input.priceMinor,
        currency: input.currency,
        listingType: input.listingType,
        propertyType: input.propertyType,
        status: input.status,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        areaSqm: input.areaSqm,
        address: input.address,
        city: input.city,
        state: input.state,
        country: input.country,
        images: [...input.images],
        createdById: input.createdById,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
    return toRecord(row);
  }

  async update(
    id: string,
    input: UpdatePropertyData,
  ): Promise<PropertyRecord | null> {
    const patch: Partial<PropertyRow> = { updatedAt: new Date() };
    if (input.title !== undefined) patch.title = input.title;
    if (input.description !== undefined) patch.description = input.description;
    if (input.priceMinor !== undefined) patch.priceMinor = input.priceMinor;
    if (input.currency !== undefined) patch.currency = input.currency;
    if (input.listingType !== undefined) patch.listingType = input.listingType;
    if (input.propertyType !== undefined)
      patch.propertyType = input.propertyType;
    if (input.status !== undefined) patch.status = input.status;
    if (input.bedrooms !== undefined) patch.bedrooms = input.bedrooms;
    if (input.bathrooms !== undefined) patch.bathrooms = input.bathrooms;
    if (input.areaSqm !== undefined) patch.areaSqm = input.areaSqm;
    if (input.address !== undefined) patch.address = input.address;
    if (input.city !== undefined) patch.city = input.city;
    if (input.state !== undefined) patch.state = input.state;
    if (input.country !== undefined) patch.country = input.country;
    if (input.images !== undefined) patch.images = [...input.images];

    const row = this.db
      .update(properties)
      .set(patch)
      .where(eq(properties.id, id))
      .returning()
      .get();
    return row ? toRecord(row) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = this.db
      .delete(properties)
      .where(eq(properties.id, id))
      .run();
    return result.changes > 0;
  }
}
