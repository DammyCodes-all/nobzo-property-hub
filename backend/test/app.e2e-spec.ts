import { randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import * as argon2 from 'argon2';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { DATABASE_TOKEN } from '../src/database/database.constants';
import type { DatabaseClient } from '../src/database/sqlite/client';
import { properties, users } from '../src/database/sqlite/schema';
import {
  USERS_REPOSITORY,
  type UsersRepository,
} from '../src/modules/users/users.repository.interface';

interface PropertyBody {
  id: string;
  title: string;
  priceMinor: number;
  bedrooms: number | null;
  location: { address: string; city: string; state: string; country: string };
  images: string[];
  createdAt: string;
}

interface ErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  path: string;
  timestamp: string;
  requestId: string;
}

const VALID_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=80';

function propertyPayload(overrides: {
  title: string;
  city: string;
  priceMinor: number;
  propertyType: string;
  listingType: string;
  bedrooms: number | null;
  areaSqm: number;
  address: string;
}): Record<string, unknown> {
  return {
    title: overrides.title,
    description:
      'A bright, well-kept home with generous living space, a fitted kitchen and quiet surroundings, described honestly for the e2e suite.',
    priceMinor: overrides.priceMinor,
    currency: 'NGN',
    listingType: overrides.listingType,
    propertyType: overrides.propertyType,
    status: 'AVAILABLE',
    bedrooms: overrides.bedrooms,
    bathrooms: 2,
    areaSqm: overrides.areaSqm,
    location: {
      address: overrides.address,
      city: overrides.city,
      state: overrides.city === 'Abuja' ? 'FCT' : 'Lagos',
      country: 'Nigeria',
    },
    images: [VALID_IMAGE],
  };
}

describe('Nobzo Property Hub API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let userToken: string;
  let propertyAId: string;
  let propertyBId: string;
  let propertyCId: string;

  const api = () => request(app.getHttpServer());

  function expectErrorEnvelope(body: ErrorBody, status: number): void {
    expect(body.statusCode).toBe(status);
    expect(typeof body.error).toBe('string');
    expect(typeof body.message).toBe('string');
    expect(body.path).toMatch(/^\/api\/v1\//);
    expect(body.timestamp).toBeTruthy();
    expect(typeof body.requestId).toBe('string');
    expect(body.requestId.length).toBeGreaterThan(0);
    expect(body).not.toHaveProperty('stack');
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();

    // Fresh tables for this suite (in-memory database, migrations applied
    // automatically by DatabaseModule), mirroring the seed accounts.
    const db = app.get<DatabaseClient>(DATABASE_TOKEN);
    db.delete(properties).run();
    db.delete(users).run();

    const usersRepository = app.get<UsersRepository>(USERS_REPOSITORY);
    const argonOptions: argon2.HashOptions = {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    };
    await usersRepository.create({
      name: 'Nobzo Admin',
      email: 'admin@nobzo.test',
      passwordHash: await argon2.hash('Admin123!', argonOptions),
      role: 'ADMIN',
    });
    await usersRepository.create({
      name: 'Demo User',
      email: 'user@nobzo.test',
      passwordHash: await argon2.hash('User123!', argonOptions),
      role: 'USER',
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health is public, DB-backed, and echoes the request id', async () => {
    const generated = await api().get('/api/v1/health').expect(200);
    expect(generated.body.data).toMatchObject({
      status: 'ok',
      database: 'up',
    });
    expect(typeof generated.body.data.uptime).toBe('number');
    expect(generated.headers['x-request-id']).toBeTruthy();

    const echoed = await api()
      .get('/api/v1/health')
      .set('x-request-id', 'e2e-request-123')
      .expect(200);
    expect(echoed.headers['x-request-id']).toBe('e2e-request-123');
  });

  it('GET /properties/:id validates UUIDs (400) and existence (404)', async () => {
    const invalid = await api().get('/api/v1/properties/not-a-uuid');
    expect(invalid.status).toBe(400);
    expectErrorEnvelope(invalid.body as ErrorBody, 400);

    const missing = await api().get(`/api/v1/properties/${randomUUID()}`);
    expect(missing.status).toBe(404);
    expectErrorEnvelope(missing.body as ErrorBody, 404);
    expect((missing.body as ErrorBody).message).toBe('Property not found');
  });

  it('registers a USER (201), rejects duplicates (409) and invalid payloads (400)', async () => {
    const created = await api()
      .post('/api/v1/auth/register')
      .send({
        name: 'Ada Okafor',
        email: 'ada@example.com',
        password: 'correct horse battery staple',
      })
      .expect(201);

    expect(created.body.data.user).toMatchObject({
      name: 'Ada Okafor',
      email: 'ada@example.com',
      role: 'USER',
    });
    expect(created.body.data.user).not.toHaveProperty('passwordHash');
    expect(created.body.data.tokenType).toBe('Bearer');
    expect(created.body.data.expiresIn).toBe(3600);
    expect(typeof created.body.data.accessToken).toBe('string');

    const duplicate = await api()
      .post('/api/v1/auth/register')
      .send({
        name: 'Ada Again',
        email: 'ADA@example.com',
        password: 'correct horse battery staple',
      })
      .expect(409);
    expectErrorEnvelope(duplicate.body as ErrorBody, 409);

    // Also proves unknown fields (role) are rejected, never mass-assigned.
    const invalid = await api()
      .post('/api/v1/auth/register')
      .send({
        name: 'A',
        email: 'not-an-email',
        password: 'short',
        role: 'ADMIN',
      })
      .expect(400);
    const invalidBody = invalid.body as ErrorBody;
    expectErrorEnvelope(invalidBody, 400);
    expect(invalidBody.message).toBe('Validation failed');
    expect(Array.isArray(invalidBody.details)).toBe(true);
    expect(invalidBody.details?.join(' ')).toContain('role');
  });

  it('login rejects wrong/unknown credentials generically and accepts valid ones', async () => {
    const wrongPassword = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'ada@example.com', password: 'wrong password value' })
      .expect(401);
    expect((wrongPassword.body as ErrorBody).message).toBe(
      'Invalid email or password',
    );

    const unknownEmail = await api()
      .post('/api/v1/auth/login')
      .send({
        email: 'nobody@example.com',
        password: 'correct horse battery staple',
      })
      .expect(401);
    expect((unknownEmail.body as ErrorBody).message).toBe(
      'Invalid email or password',
    );

    const userLogin = await api()
      .post('/api/v1/auth/login')
      .send({
        email: 'ada@example.com',
        password: 'correct horse battery staple',
      })
      .expect(200);
    userToken = userLogin.body.data.accessToken as string;
    expect(userLogin.body.data.user.role).toBe('USER');

    const adminLogin = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'admin@nobzo.test', password: 'Admin123!' })
      .expect(200);
    adminToken = adminLogin.body.data.accessToken as string;
    expect(adminLogin.body.data.user.role).toBe('ADMIN');
  });

  it('GET /auth/me requires a valid token and returns the current user', async () => {
    const me = await api()
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
    expect(me.body.data).toMatchObject({
      email: 'ada@example.com',
      role: 'USER',
    });
    expect(me.body.data).not.toHaveProperty('passwordHash');

    const noToken = await api().get('/api/v1/auth/me').expect(401);
    expectErrorEnvelope(noToken.body as ErrorBody, 401);

    const badToken = await api()
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.value')
      .expect(401);
    expectErrorEnvelope(badToken.body as ErrorBody, 401);
  });

  it('property writes are ADMIN-only (401 without token, 403 as USER)', async () => {
    const payload = propertyPayload({
      title: '4-Bedroom Duplex in Lekki Phase 1',
      city: 'Lagos',
      priceMinor: 25_000_000_000,
      propertyType: 'DUPLEX',
      listingType: 'SALE',
      bedrooms: 4,
      areaSqm: 420,
      address: '12 Admiralty Way, Lekki Phase 1',
    });

    const noToken = await api().post('/api/v1/properties').send(payload);
    expect(noToken.status).toBe(401);
    expectErrorEnvelope(noToken.body as ErrorBody, 401);

    const asUser = await api()
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${userToken}`)
      .send(payload)
      .expect(403);
    expectErrorEnvelope(asUser.body as ErrorBody, 403);
  });

  it('an ADMIN can create properties (201) with the nested location shape', async () => {
    const createdA = await api()
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(
        propertyPayload({
          title: '4-Bedroom Duplex in Lekki Phase 1',
          city: 'Lagos',
          priceMinor: 25_000_000_000,
          propertyType: 'DUPLEX',
          listingType: 'SALE',
          bedrooms: 4,
          areaSqm: 420,
          address: '12 Admiralty Way, Lekki Phase 1',
        }),
      )
      .expect(201);
    const bodyA = createdA.body.data as PropertyBody;
    propertyAId = bodyA.id;
    expect(bodyA.priceMinor).toBe(25_000_000_000);
    expect(bodyA.location).toEqual({
      address: '12 Admiralty Way, Lekki Phase 1',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
    });
    expect(bodyA.createdAt).toContain('T');

    const createdB = await api()
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(
        propertyPayload({
          title: '2-Bedroom Apartment in Wuse 2',
          city: 'Abuja',
          priceMinor: 180_000_000,
          propertyType: 'APARTMENT',
          listingType: 'RENT',
          bedrooms: 2,
          areaSqm: 85,
          address: '3 Ademola Adetokunbo Crescent, Wuse 2',
        }),
      )
      .expect(201);
    propertyBId = (createdB.body.data as PropertyBody).id;

    const createdC = await api()
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(
        propertyPayload({
          title: '100% Bright Studio Apartment in Surulere',
          city: 'Lagos',
          priceMinor: 300_000_000,
          propertyType: 'APARTMENT',
          listingType: 'RENT',
          bedrooms: 1,
          areaSqm: 60,
          address: '9 Adeniran Ogunsanya Street, Surulere',
        }),
      )
      .expect(201);
    propertyCId = (createdC.body.data as PropertyBody).id;
  });

  it('public reads return a single property without a token', async () => {
    const res = await api()
      .get(`/api/v1/properties/${propertyAId}`)
      .expect(200);
    expect((res.body.data as PropertyBody).id).toBe(propertyAId);
  });

  it('list supports pagination meta', async () => {
    const page1 = await api()
      .get('/api/v1/properties')
      .query({ limit: 2, page: 1 })
      .expect(200);
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.meta).toEqual({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: true,
    });

    const page2 = await api()
      .get('/api/v1/properties')
      .query({ limit: 2, page: 2 })
      .expect(200);
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.meta.hasNextPage).toBe(false);
  });

  it('list filters by city (case-insensitive), type, status and q', async () => {
    const byCity = await api()
      .get('/api/v1/properties')
      .query({ city: 'lagos' })
      .expect(200);
    expect(byCity.body.meta.total).toBe(2);

    const byType = await api()
      .get('/api/v1/properties')
      .query({ propertyType: 'APARTMENT' })
      .expect(200);
    expect(byType.body.meta.total).toBe(2);

    const bySearch = await api()
      .get('/api/v1/properties')
      .query({ q: 'Surulere', status: 'AVAILABLE' })
      .expect(200);
    expect(bySearch.body.meta.total).toBe(1);
    expect((bySearch.body.data[0] as PropertyBody).id).toBe(propertyCId);
  });

  it('search escapes LIKE wildcards so % matches literally', async () => {
    const res = await api()
      .get('/api/v1/properties')
      .query({ q: '%' })
      .expect(200);
    expect(res.body.meta.total).toBe(1);
    expect((res.body.data[0] as PropertyBody).id).toBe(propertyCId);
  });

  it('list sorts by price in both directions', async () => {
    const asc = await api()
      .get('/api/v1/properties')
      .query({ sort: 'price_asc' })
      .expect(200);
    expect(
      (asc.body.data as PropertyBody[]).map((property) => property.id),
    ).toEqual([propertyBId, propertyCId, propertyAId]);

    const desc = await api()
      .get('/api/v1/properties')
      .query({ sort: 'price_desc' })
      .expect(200);
    expect(
      (desc.body.data as PropertyBody[]).map((property) => property.id),
    ).toEqual([propertyAId, propertyCId, propertyBId]);
  });

  it('list rejects invalid enum values and unknown query parameters (400)', async () => {
    const badStatus = await api()
      .get('/api/v1/properties')
      .query({ status: 'NOPE' })
      .expect(400);
    expectErrorEnvelope(badStatus.body as ErrorBody, 400);

    const unknownParam = await api()
      .get('/api/v1/properties')
      .query({ foo: 'bar' })
      .expect(400);
    expectErrorEnvelope(unknownParam.body as ErrorBody, 400);
  });

  it('USER cannot PATCH or DELETE, ADMIN validation and 404s behave', async () => {
    await api()
      .patch(`/api/v1/properties/${propertyBId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'A renamed title by a user' })
      .expect(403);

    await api()
      .delete(`/api/v1/properties/${propertyBId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);

    const emptyPatch = await api()
      .patch(`/api/v1/properties/${propertyBId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(400);
    expectErrorEnvelope(emptyPatch.body as ErrorBody, 400);

    const missingPatch = await api()
      .patch(`/api/v1/properties/${randomUUID()}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'A perfectly valid new title' })
      .expect(404);
    expectErrorEnvelope(missingPatch.body as ErrorBody, 404);
  });

  it('ADMIN PATCH partially updates, including clearing bedrooms with null', async () => {
    const res = await api()
      .patch(`/api/v1/properties/${propertyBId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: '2-Bedroom Apartment in Wuse II',
        bedrooms: null,
        location: { city: 'Abuja' },
      })
      .expect(200);
    const updated = res.body.data as PropertyBody;
    expect(updated.title).toBe('2-Bedroom Apartment in Wuse II');
    expect(updated.bedrooms).toBeNull();
    expect(updated.location.city).toBe('Abuja');
    // Untouched fields survive a partial location patch.
    expect(updated.location.address).toContain('Wuse 2');
  });

  it('create validation returns the 400 envelope with details', async () => {
    const res = await api()
      .post('/api/v1/properties')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Tiny',
        description: 'short',
        priceMinor: -5,
        listingType: 'SALE',
        propertyType: 'HOUSE',
        areaSqm: 0,
        location: { address: '1 Somewhere', city: 'Lagos', state: 'Lagos' },
        images: ['not-a-url'],
        unexpectedField: true,
      })
      .expect(400);
    const body = res.body as ErrorBody;
    expectErrorEnvelope(body, 400);
    expect(body.message).toBe('Validation failed');
    expect(Array.isArray(body.details)).toBe(true);
    expect(body.details?.join(' ')).toContain('priceMinor');
  });

  it('ADMIN DELETE hard-deletes (204) and later reads/deletes 404', async () => {
    const deleted = await api()
      .delete(`/api/v1/properties/${propertyCId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);
    expect(deleted.text).toBe('');

    await api().get(`/api/v1/properties/${propertyCId}`).expect(404);

    const deletedAgain = await api()
      .delete(`/api/v1/properties/${propertyCId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
    expectErrorEnvelope(deletedAgain.body as ErrorBody, 404);
  });
});
