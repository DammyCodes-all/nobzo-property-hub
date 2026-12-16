import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import type { QueryPropertiesDto } from './dto/query-properties.dto';
import type { UpdatePropertyDto } from './dto/update-property.dto';
import type { PropertiesRepository } from './properties-repository.interface';
import { PropertiesService } from './properties.service';
import type { PropertyRecord } from './properties.types';

function makeRecord(
  overrides: Partial<PropertyRecord> = {},
): PropertyRecord {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    title: '4-Bedroom Duplex in Lekki Phase 1',
    description: 'A bright, recently renovated duplex near Admiralty Way.',
    priceMinor: 25_000_000_000,
    currency: 'NGN',
    listingType: 'SALE',
    propertyType: 'DUPLEX',
    status: 'AVAILABLE',
    bedrooms: 4,
    bathrooms: 5,
    areaSqm: 420,
    address: '12 Admiralty Way',
    city: 'Lagos',
    state: 'Lagos',
    country: 'Nigeria',
    images: ['https://images.unsplash.com/photo-example?w=1200'],
    createdById: 'admin-1',
    createdAt: new Date('2026-12-16T10:00:00.000Z'),
    updatedAt: new Date('2026-12-16T10:00:00.000Z'),
    ...overrides,
  };
}

describe('PropertiesService', () => {
  let repository: jest.Mocked<PropertiesRepository>;
  let service: PropertiesService;

  beforeEach(() => {
    repository = {
      findMany: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    service = new PropertiesService(repository);
  });

  describe('list', () => {
    it('maps records to the nested location shape and builds pagination meta', async () => {
      repository.findMany.mockResolvedValue({
        items: [makeRecord()],
        total: 13,
      });

      const query: QueryPropertiesDto = {
        page: 2,
        limit: 12,
        q: ' Lekki ',
        city: ' Lagos ',
        propertyType: 'DUPLEX',
        status: 'AVAILABLE',
        sort: 'newest',
      };
      const result = await service.list(query);

      expect(repository.findMany).toHaveBeenCalledWith({
        page: 2,
        limit: 12,
        q: 'Lekki',
        city: 'Lagos',
        propertyType: 'DUPLEX',
        status: 'AVAILABLE',
        sort: 'newest',
      });
      expect(result.meta).toEqual({
        page: 2,
        limit: 12,
        total: 13,
        totalPages: 2,
        hasNextPage: false,
      });
      expect(result.data[0].location).toEqual({
        address: '12 Admiralty Way',
        city: 'Lagos',
        state: 'Lagos',
        country: 'Nigeria',
      });
      expect(result.data[0].createdAt).toBe('2026-12-16T10:00:00.000Z');
      expect(result.data[0]).not.toHaveProperty('createdById');
    });

    it('reports hasNextPage and zero totalPages for an empty result', async () => {
      repository.findMany.mockResolvedValue({ items: [], total: 0 });

      const result = await service.list({
        page: 1,
        limit: 12,
        sort: 'price_asc',
      } as QueryPropertiesDto);

      expect(result.meta).toEqual({
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
      });
      expect(repository.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ sort: 'price_asc' }),
      );
    });
  });

  describe('getById', () => {
    it('returns the mapped property', async () => {
      repository.findById.mockResolvedValue(makeRecord());
      const result = await service.getById(
        '11111111-1111-4111-8111-111111111111',
      );
      expect(result.title).toContain('Lekki');
    });

    it('throws 404 when the property does not exist', async () => {
      repository.findById.mockResolvedValue(null);
      await expect(
        service.getById('11111111-1111-4111-8111-111111111111'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('create', () => {
    it('flattens location, applies defaults, and records the creator', async () => {
      repository.create.mockImplementation(async (input) => ({
        ...makeRecord(),
        ...input,
      }));

      const result = await service.create(
        {
          title: '4-Bedroom Duplex in Lekki Phase 1',
          description: 'A bright, recently renovated duplex near Admiralty Way.',
          priceMinor: 25_000_000_000,
          listingType: 'SALE',
          propertyType: 'DUPLEX',
          areaSqm: 420,
          bedrooms: 4,
          bathrooms: 5,
          location: {
            address: '12 Admiralty Way',
            city: 'Lagos',
            state: 'Lagos',
          },
          images: ['https://images.unsplash.com/photo-example?w=1200'],
        } as never,
        'admin-1',
      );

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          currency: 'NGN',
          status: 'AVAILABLE',
          country: 'Nigeria',
          address: '12 Admiralty Way',
          city: 'Lagos',
          createdById: 'admin-1',
        }),
      );
      expect(result.location.city).toBe('Lagos');
    });
  });

  describe('update', () => {
    it('rejects an empty patch with 400', async () => {
      await expect(service.update('some-id', {} as UpdatePropertyDto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('rejects a patch with an empty location object', async () => {
      await expect(
        service.update('some-id', { location: {} }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('flattens a partial location and passes null bedrooms through', async () => {
      repository.update.mockResolvedValue(makeRecord({ bedrooms: null }));
      await service.update('some-id', {
        bedrooms: null,
        location: { city: 'Abuja' },
      });
      expect(repository.update).toHaveBeenCalledWith('some-id', {
        bedrooms: null,
        city: 'Abuja',
      });
    });

    it('throws 404 when updating a missing property', async () => {
      repository.update.mockResolvedValue(null);
      await expect(
        service.update('missing-id', { title: 'A new valid title' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('delete', () => {
    it('throws 404 when deleting a missing property', async () => {
      repository.delete.mockResolvedValue(false);
      await expect(service.delete('missing-id')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('resolves when the repository deletes the row', async () => {
      repository.delete.mockResolvedValue(true);
      await expect(service.delete('some-id')).resolves.toBeUndefined();
    });
  });
});
