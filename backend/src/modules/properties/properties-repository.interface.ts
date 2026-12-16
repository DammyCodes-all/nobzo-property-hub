import type {
  CreatePropertyData,
  PaginatedProperties,
  PropertyFilters,
  PropertyRecord,
  UpdatePropertyData,
} from './properties.types';

export const PROPERTIES_REPOSITORY = Symbol('PROPERTIES_REPOSITORY');

export interface PropertiesRepository {
  findMany(filters: PropertyFilters): Promise<PaginatedProperties>;
  findById(id: string): Promise<PropertyRecord | null>;
  create(input: CreatePropertyData): Promise<PropertyRecord>;
  update(
    id: string,
    input: UpdatePropertyData,
  ): Promise<PropertyRecord | null>;
  delete(id: string): Promise<boolean>;
}
