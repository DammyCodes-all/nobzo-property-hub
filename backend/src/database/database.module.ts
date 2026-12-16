import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Global, Module } from '@nestjs/common';

import { DATABASE_TOKEN } from './database.constants';
import {
  createSqliteDatabase,
  type DatabaseClient,
  type SqliteDatabase,
} from './sqlite/client';

/**
 * Owns the raw SQLite connection so it can be closed on shutdown.
 * Only repository implementations (and tests) inject DATABASE_TOKEN;
 * services and controllers never do.
 */
@Injectable()
class DatabaseProvider implements OnModuleDestroy {
  readonly db: DatabaseClient;
  private readonly connection: SqliteDatabase;

  constructor(configService: ConfigService) {
    const databasePath =
      configService.get<string>('DATABASE_PATH') ?? './data/nobzo.db';
    this.connection = createSqliteDatabase(databasePath);
    this.db = this.connection.db;
  }

  onModuleDestroy(): void {
    this.connection.sqlite.close();
  }
}

@Global()
@Module({
  providers: [
    DatabaseProvider,
    {
      provide: DATABASE_TOKEN,
      useFactory: (provider: DatabaseProvider) => provider.db,
      inject: [DatabaseProvider],
    },
  ],
  exports: [DATABASE_TOKEN],
})
export class DatabaseModule {}
