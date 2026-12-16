import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreatePropertyDto } from './dto/create-property.dto';
import { QueryPropertiesDto } from './dto/query-properties.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import {
  PROPERTIES_REPOSITORY,
  type PropertiesRepository,
} from './properties-repository.interface';
import type {
  PropertyRecord,
  PropertyResponse,
  UpdatePropertyData,
} from './properties.types';

export interface PaginatedPropertyResponse {
  data: PropertyResponse[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}

function toResponse(record: PropertyRecord): PropertyResponse {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    priceMinor: record.priceMinor,
    currency: record.currency,
    listingType: record.listingType,
    propertyType: record.propertyType,
    status: record.status,
    bedrooms: record.bedrooms,
    bathrooms: record.bathrooms,
    areaSqm: record.areaSqm,
    location: {
      address: record.address,
      city: record.city,
      state: record.state,
      country: record.country,
    },
    images: [...record.images],
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

@Injectable()
export class PropertiesService {
  constructor(
    @Inject(PROPERTIES_REPOSITORY)
    private readonly propertiesRepository: PropertiesRepository,
  ) {}

  async list(query: QueryPropertiesDto): Promise<PaginatedPropertyResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const result = await this.propertiesRepository.findMany({
      page,
      limit,
      q: query.q?.trim() ? query.q.trim() : undefined,
      city: query.city?.trim() ? query.city.trim() : undefined,
      propertyType: query.propertyType,
      status: query.status,
      sort: query.sort ?? 'newest',
    });

    const totalPages = Math.ceil(result.total / limit);
    return {
      data: result.items.map(toResponse),
      meta: {
        page,
        limit,
        total: result.total,
        totalPages,
        hasNextPage: page < totalPages,
      },
    };
  }

  async getById(id: string): Promise<PropertyResponse> {
    const record = await this.propertiesRepository.findById(id);
    if (!record) throw new NotFoundException('Property not found');
    return toResponse(record);
  }

  async create(
    dto: CreatePropertyDto,
    createdById: string,
  ): Promise<PropertyResponse> {
    const record = await this.propertiesRepository.create({
      title: dto.title,
      description: dto.description,
      priceMinor: dto.priceMinor,
      currency: dto.currency?.trim().toUpperCase() || 'NGN',
      listingType: dto.listingType,
      propertyType: dto.propertyType,
      status: dto.status ?? 'AVAILABLE',
      bedrooms: dto.bedrooms ?? null,
      bathrooms: dto.bathrooms ?? null,
      areaSqm: dto.areaSqm,
      address: dto.location.address,
      city: dto.location.city,
      state: dto.location.state,
      country: dto.location.country?.trim() || 'Nigeria',
      images: [...dto.images],
      createdById,
    });
    return toResponse(record);
  }

  async update(
    id: string,
    dto: UpdatePropertyDto,
  ): Promise<PropertyResponse> {
    const data: UpdatePropertyData = {};

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.priceMinor !== undefined) data.priceMinor = dto.priceMinor;
    if (dto.currency !== undefined)
      data.currency = dto.currency.trim().toUpperCase();
    if (dto.listingType !== undefined) data.listingType = dto.listingType;
    if (dto.propertyType !== undefined) data.propertyType = dto.propertyType;
    if (dto.status !== undefined) data.status = dto.status;
    // null is meaningful here: it clears bedrooms/bathrooms.
    if (dto.bedrooms !== undefined) data.bedrooms = dto.bedrooms;
    if (dto.bathrooms !== undefined) data.bathrooms = dto.bathrooms;
    if (dto.areaSqm !== undefined) data.areaSqm = dto.areaSqm;
    if (dto.images !== undefined) data.images = [...dto.images];

    if (dto.location) {
      if (dto.location.address !== undefined)
        data.address = dto.location.address;
      if (dto.location.city !== undefined) data.city = dto.location.city;
      if (dto.location.state !== undefined) data.state = dto.location.state;
      if (dto.location.country !== undefined)
        data.country = dto.location.country;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field must be provided');
    }

    const record = await this.propertiesRepository.update(id, data);
    if (!record) throw new NotFoundException('Property not found');
    return toResponse(record);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.propertiesRepository.delete(id);
    if (!deleted) throw new NotFoundException('Property not found');
  }
}
