import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';

import { DATABASE_TOKEN } from '../../../database/database.constants';
import type { DatabaseClient } from '../../../database/sqlite/client';
import type { HealthRepository } from '../health-repository.interface';

@Injectable()
export class SqliteHealthRepository implements HealthRepository {
  constructor(
    @Inject(DATABASE_TOKEN) private readonly db: DatabaseClient,
  ) {}

  async ping(): Promise<boolean> {
    try {
      this.db.get(sql`SELECT 1 AS ok`);
      return true;
    } catch {
      return false;
    }
  }
}
