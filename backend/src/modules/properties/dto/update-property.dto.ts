import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  LISTING_TYPES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  type ListingType,
  type PropertyStatus,
  type PropertyType,
} from '../properties.types';
import { UpdateLocationDto } from './location.dto';

/**
 * All fields optional. The service rejects an empty patch with 400.
 * No defaults here: absent fields must stay absent so PATCH never
 * accidentally overwrites stored values.
 */
export class UpdatePropertyDto {
  @ApiPropertyOptional({ example: '4-Bedroom Duplex in Lekki Phase 1', minLength: 3, maxLength: 160 })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional({
    example:
      'A bright, recently renovated duplex a short walk from Admiralty Way, with a fitted kitchen, generous living space and a private garden.',
    minLength: 20,
    maxLength: 5000,
  })
  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({
    example: 25000000000,
    description: 'Price in kobo (integer minor units).',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  priceMinor?: number;

  @ApiPropertyOptional({ example: 'NGN', minLength: 3, maxLength: 3 })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiPropertyOptional({ enum: LISTING_TYPES, example: 'SALE' })
  @IsOptional()
  @IsIn(LISTING_TYPES)
  listingType?: ListingType;

  @ApiPropertyOptional({ enum: PROPERTY_TYPES, example: 'DUPLEX' })
  @IsOptional()
  @IsIn(PROPERTY_TYPES)
  propertyType?: PropertyType;

  @ApiPropertyOptional({ enum: PROPERTY_STATUSES, example: 'AVAILABLE' })
  @IsOptional()
  @IsIn(PROPERTY_STATUSES)
  status?: PropertyStatus;

  @ApiPropertyOptional({ example: 4, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  bedrooms?: number | null;

  @ApiPropertyOptional({ example: 5, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  bathrooms?: number | null;

  @ApiPropertyOptional({ example: 420 })
  @IsOptional()
  @IsInt()
  @Min(1)
  areaSqm?: number;

  @ApiPropertyOptional({ type: UpdateLocationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateLocationDto)
  location?: UpdateLocationDto;

  @ApiPropertyOptional({
    example: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200'],
    minItems: 1,
    maxItems: 10,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @IsUrl({ require_protocol: true }, { each: true })
  images?: string[];
}
