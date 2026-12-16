import { ApiProperty } from '@nestjs/swagger';

import {
  LISTING_TYPES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  type ListingType,
  type PropertyStatus,
  type PropertyType,
} from '../properties.types';

export class PropertyLocationResponseDto {
  @ApiProperty({ example: '12 Admiralty Way' })
  address!: string;

  @ApiProperty({ example: 'Lagos' })
  city!: string;

  @ApiProperty({ example: 'Lagos' })
  state!: string;

  @ApiProperty({ example: 'Nigeria' })
  country!: string;
}

export class PropertyResponseDto {
  @ApiProperty({ example: 'uuid' })
  id!: string;

  @ApiProperty({ example: '4-Bedroom Duplex in Lekki Phase 1' })
  title!: string;

  @ApiProperty({ example: 'A bright, recently renovated duplex...' })
  description!: string;

  @ApiProperty({ example: 25000000000, description: 'Integer kobo.' })
  priceMinor!: number;

  @ApiProperty({ example: 'NGN' })
  currency!: string;

  @ApiProperty({ enum: LISTING_TYPES, example: 'SALE' })
  listingType!: ListingType;

  @ApiProperty({ enum: PROPERTY_TYPES, example: 'DUPLEX' })
  propertyType!: PropertyType;

  @ApiProperty({ enum: PROPERTY_STATUSES, example: 'AVAILABLE' })
  status!: PropertyStatus;

  @ApiProperty({ example: 4, nullable: true })
  bedrooms!: number | null;

  @ApiProperty({ example: 5, nullable: true })
  bathrooms!: number | null;

  @ApiProperty({ example: 420 })
  areaSqm!: number;

  @ApiProperty({ type: PropertyLocationResponseDto })
  location!: PropertyLocationResponseDto;

  @ApiProperty({ example: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200'] })
  images!: string[];

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}
