import { existsSync, mkdirSync } from 'node:fs';
import * as path from 'node:path';

import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

import * as schema from './schema';

export type DatabaseClient = BetterSQLite3Database<typeof schema>;

export interface SqliteDatabase {
  sqlite: Database.Database;
  db: DatabaseClient;
}

function resolveMigrationsFolder(): string {
  // Running from backend/ (pnpm scripts, tests) finds ./drizzle directly.
  // This also covers Jest ESM, where __dirname is not defined.
  const fromCwd = path.resolve(process.cwd(), 'drizzle');
  if (existsSync(fromCwd)) return fromCwd;
  // src/database/sqlite and dist/database/sqlite are both three levels
  // below the backend root, so this works in dev (ts-node) and prod (CJS).
  if (typeof __dirname !== 'undefined') {
    const fromModule = path.join(__dirname, '../../../drizzle');
    if (existsSync(fromModule)) return fromModule;
  }
  return fromCwd;
}

export function createSqliteDatabase(
  databasePath: string,
  options: { runMigrations?: boolean } = {},
): SqliteDatabase {
  const { runMigrations = true } = options;
  const isMemory = databasePath === ':memory:';
  const resolvedPath = isMemory
    ? databasePath
    : path.isAbsolute(databasePath)
      ? databasePath
      : path.resolve(process.cwd(), databasePath);

  if (!isMemory) {
    mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const sqlite = new Database(resolvedPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  sqlite.pragma('busy_timeout = 5000');

  const db = drizzle(sqlite, { schema });

  if (runMigrations) {
    migrate(db, { migrationsFolder: resolveMigrationsFolder() });
  }

  return { sqlite, db };
}
