import { createSqliteDatabase } from '../src/database/sqlite/client';

const databasePath = process.env.DATABASE_PATH ?? './data/nobzo.db';
const { sqlite } = createSqliteDatabase(databasePath);
console.log(`Migrations applied to ${databasePath}`);
sqlite.close();
