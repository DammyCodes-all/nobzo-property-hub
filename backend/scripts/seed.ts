import { randomUUID } from 'node:crypto';

import * as argon2 from 'argon2';

import { createSqliteDatabase } from '../src/database/sqlite/client';
import {
  properties,
  users,
  type ListingType,
  type PropertyStatus,
  type PropertyType,
} from '../src/database/sqlite/schema';

interface SeedProperty {
  title: string;
  description: string;
  // Naira amount for readability; stored as integer kobo (naira * 100).
  priceNaira: number;
  listingType: ListingType;
  propertyType: PropertyType;
  status: PropertyStatus;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number;
  address: string;
  city: string;
  state: string;
  images: string[];
}

const img = (id: string): string =>
  `https://images.unsplash.com/${id}?w=1200&auto=format&fit=crop&q=80`;

const SEED_PROPERTIES: SeedProperty[] = [
  {
    title: '4-Bedroom Duplex in Lekki Phase 1',
    description:
      'A bright, recently renovated corner duplex a short walk from Admiralty Way, with a fitted kitchen, generous family lounge, en-suite bedrooms and a private rear garden shaded by mature trees.',
    priceNaira: 250_000_000,
    listingType: 'SALE',
    propertyType: 'DUPLEX',
    status: 'AVAILABLE',
    bedrooms: 4,
    bathrooms: 5,
    areaSqm: 420,
    address: '12 Admiralty Way, Lekki Phase 1',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1600596542815-ffad4c1539a9'),
      img('photo-1600607687939-ce8a6c25118c'),
      img('photo-1600607687920-4e2a09cf159d'),
    ],
  },
  {
    title: '3-Bedroom Apartment near Banana Island Road, Ikoyi',
    description:
      'A calm third-floor apartment with lagoon-facing windows, a modern open-plan kitchen and two dedicated parking bays, minutes from Falomo bridge and the Ikoyi club lawns.',
    priceNaira: 8_500_000,
    listingType: 'RENT',
    propertyType: 'APARTMENT',
    status: 'AVAILABLE',
    bedrooms: 3,
    bathrooms: 4,
    areaSqm: 165,
    address: '8 Banana Island Road, Ikoyi',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1522708323590-d24dbb6b0267'),
      img('photo-1493809842364-78817add7ffb'),
      img('photo-1502672260266-1c1ef2d93688'),
    ],
  },
  {
    title: '5-Bedroom Detached House in Maitama',
    description:
      'A solidly built detached family house on a quiet Maitama street, with a study, a boys quarters, ample parking and a mature mango tree over the back patio for long Abuja evenings.',
    priceNaira: 180_000_000,
    listingType: 'SALE',
    propertyType: 'HOUSE',
    status: 'AVAILABLE',
    bedrooms: 5,
    bathrooms: 6,
    areaSqm: 510,
    address: '23 Mississippi Crescent, Maitama',
    city: 'Abuja',
    state: 'FCT',
    images: [
      img('photo-1600585154340-be6161a56a0c'),
      img('photo-1512917774080-9991f1c4c750'),
      img('photo-1600566753086-00f18fb6b3ea'),
    ],
  },
  {
    title: '4-Bedroom Semi-Detached Duplex in Ikeja GRA',
    description:
      'A well-kept semi-detached duplex inside Ikeja GRA with a marble-tiled living room, a fitted pantry kitchen, a study nook and quick access to Allen Avenue and the domestic airport road.',
    priceNaira: 6_000_000,
    listingType: 'RENT',
    propertyType: 'DUPLEX',
    status: 'AVAILABLE',
    bedrooms: 4,
    bathrooms: 5,
    areaSqm: 340,
    address: '5 Joel Ogunnaike Street, Ikeja GRA',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1580587771525-78b9dba3b914'),
      img('photo-1568605114967-8130f3a36994'),
      img('photo-1605146769289-440113cc3d00'),
    ],
  },
  {
    title: '2-Bedroom Apartment in Yaba',
    description:
      'A neat, light-filled apartment ideal for a young professional, close to the University of Lagos gate and Herbert Macaulay Way, with treated water, a backup inverter socket and a small balcony.',
    priceNaira: 2_800_000,
    listingType: 'RENT',
    propertyType: 'APARTMENT',
    status: 'RENTED',
    bedrooms: 2,
    bathrooms: 3,
    areaSqm: 95,
    address: '14 Abiodun Street, Yaba',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1560448204-e02f11c3d0e2'),
      img('photo-1494526585095-c41746248156'),
      img('photo-1600210492486-724fe5c67fb0'),
    ],
  },
  {
    title: '5-Bedroom Waterfront Duplex on Banana Island',
    description:
      'An architect-designed waterfront duplex on Banana Island with floor-to-ceiling glass, a private jetty-facing terrace, a pool deck and staff quarters, finished to an exacting standard throughout.',
    priceNaira: 850_000_000,
    listingType: 'SALE',
    propertyType: 'DUPLEX',
    status: 'AVAILABLE',
    bedrooms: 5,
    bathrooms: 7,
    areaSqm: 760,
    address: '1 Banana Island Road, Ikoyi',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1613490493576-7fde63acd811'),
      img('photo-1613977257363-707ba9348227'),
      img('photo-1564013799919-ab600027ffc6'),
    ],
  },
  {
    title: '800sqm Residential Land in Guzape',
    description:
      'A dry, table-top 800 square metre residential plot in Guzape with a registered survey and right of occupancy documents ready, on a tarred estate road with water and power already extended nearby.',
    priceNaira: 95_000_000,
    listingType: 'SALE',
    propertyType: 'LAND',
    status: 'AVAILABLE',
    bedrooms: null,
    bathrooms: null,
    areaSqm: 800,
    address: 'Plot 7, Guzape District',
    city: 'Abuja',
    state: 'FCT',
    images: [
      img('photo-1500382017468-9049fed747ef'),
      img('photo-1449844908441-8829872d2607'),
      img('photo-1570129477492-45c003edd2be'),
    ],
  },
  {
    title: 'Open-Plan Commercial Space in Victoria Island',
    description:
      'A 600 square metre open-plan commercial floor on Adeola Odeku Street with a reception lobby, two meeting rooms, fibre connectivity and dedicated parking, suitable for a headquarters or clinic.',
    priceNaira: 45_000_000,
    listingType: 'RENT',
    propertyType: 'COMMERCIAL',
    status: 'AVAILABLE',
    bedrooms: null,
    bathrooms: 4,
    areaSqm: 600,
    address: '21 Adeola Odeku Street, Victoria Island',
    city: 'Lagos',
    state: 'Lagos',
    images: [
      img('photo-1486406146926-c627a92ad1ab'),
      img('photo-1497366216548-37526070297c'),
      img('photo-1497366811353-6870744d04b2'),
    ],
  },
];

async function main(): Promise<void> {
  const databasePath = process.env.DATABASE_PATH ?? './data/nobzo.db';
  const { sqlite, db } = createSqliteDatabase(databasePath);

  try {
    const [adminPasswordHash, userPasswordHash] = await Promise.all([
      argon2.hash('Admin123!', {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
      }),
      argon2.hash('User123!', {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
      }),
    ]);

    const now = new Date();
    const adminId = randomUUID();
    const userId = randomUUID();

    db.transaction((tx) => {
      tx.delete(properties).run();
      tx.delete(users).run();

      tx.insert(users)
        .values([
          {
            id: adminId,
            name: 'Nobzo Admin',
            email: 'admin@nobzo.test',
            passwordHash: adminPasswordHash,
            role: 'ADMIN',
            createdAt: now,
            updatedAt: now,
          },
          {
            id: userId,
            name: 'Demo User',
            email: 'user@nobzo.test',
            passwordHash: userPasswordHash,
            role: 'USER',
            createdAt: now,
            updatedAt: now,
          },
        ])
        .run();

      for (const property of SEED_PROPERTIES) {
        tx.insert(properties)
          .values({
            id: randomUUID(),
            title: property.title,
            description: property.description,
            priceMinor: property.priceNaira * 100,
            currency: 'NGN',
            listingType: property.listingType,
            propertyType: property.propertyType,
            status: property.status,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            areaSqm: property.areaSqm,
            address: property.address,
            city: property.city,
            state: property.state,
            country: 'Nigeria',
            images: property.images,
            createdById: adminId,
            createdAt: now,
            updatedAt: now,
          })
          .run();
      }
    });

    console.log(`Seeded 2 users and ${SEED_PROPERTIES.length} properties into ${databasePath}`);
    console.log('Demo accounts: admin@nobzo.test / Admin123! (ADMIN), user@nobzo.test / User123! (USER)');
  } finally {
    sqlite.close();
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed', error);
  process.exit(1);
});
