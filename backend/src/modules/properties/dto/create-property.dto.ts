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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  LISTING_TYPES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  type ListingType,
  type PropertyStatus,
  type PropertyType,
} from '../properties.types';
import { CreateLocationDto } from './location.dto';

export class CreatePropertyDto {
  @ApiProperty({ example: '4-Bedroom Duplex in Lekki Phase 1', minLength: 3, maxLength: 160 })
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title!: string;

  @ApiProperty({
    example:
      'A bright, recently renovated duplex a short walk from Admiralty Way, with a fitted kitchen, generous living space and a private garden.',
    minLength: 20,
    maxLength: 5000,
  })
  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  description!: string;

  @ApiProperty({
    example: 25000000000,
    description: 'Price in kobo (integer minor units). ₦250,000,000 = 25000000000.',
  })
  @IsInt()
  @Min(1)
  priceMinor!: number;

  @ApiPropertyOptional({ example: 'NGN', default: 'NGN', minLength: 3, maxLength: 3 })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiProperty({ enum: LISTING_TYPES, example: 'SALE' })
  @IsIn(LISTING_TYPES)
  listingType!: ListingType;

  @ApiProperty({ enum: PROPERTY_TYPES, example: 'DUPLEX' })
  @IsIn(PROPERTY_TYPES)
  propertyType!: PropertyType;

  @ApiPropertyOptional({
    enum: PROPERTY_STATUSES,
    example: 'AVAILABLE',
    default: 'AVAILABLE',
  })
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

  @ApiProperty({ example: 420, description: 'Positive integer square metres.' })
  @IsInt()
  @Min(1)
  areaSqm!: number;

  @ApiProperty({ type: CreateLocationDto })
  @ValidateNested()
  @Type(() => CreateLocationDto)
  location!: CreateLocationDto;

  @ApiProperty({
    example: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200'],
    minItems: 1,
    maxItems: 10,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @IsUrl({ require_protocol: true }, { each: true })
  images!: string[];
}
