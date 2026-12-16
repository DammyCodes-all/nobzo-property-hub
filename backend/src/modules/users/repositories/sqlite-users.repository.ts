import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import { DATABASE_TOKEN } from '../../../database/database.constants';
import type { DatabaseClient } from '../../../database/sqlite/client';
import { users } from '../../../database/sqlite/schema';
import type {
  CreateUserData,
  UserRecord,
  UsersRepository,
} from '../users.repository.interface';

function toRecord(row: typeof users.$inferSelect): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    role: row.role,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class SqliteUsersRepository implements UsersRepository {
  constructor(
    @Inject(DATABASE_TOKEN) private readonly db: DatabaseClient,
  ) {}

  async findById(id: string): Promise<UserRecord | null> {
    const row = this.db.select().from(users).where(eq(users.id, id)).get();
    return row ? toRecord(row) : null;
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const row = this.db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .get();
    return row ? toRecord(row) : null;
  }

  async create(input: CreateUserData): Promise<UserRecord> {
    const now = new Date();
    const row = this.db
      .insert(users)
      .values({
        id: randomUUID(),
        name: input.name,
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        role: input.role,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
    return toRecord(row);
  }
}
