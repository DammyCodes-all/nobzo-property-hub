import { writeFileSync } from 'node:fs';
import * as path from 'node:path';

import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createOpenApiDocument, setupApp } from '../src/app.setup';

// Exporting the document does not need a real database file or a real
// secret; the app still validates its configuration on boot.
process.env.DATABASE_PATH = process.env.DATABASE_PATH ?? ':memory:';
process.env.JWT_SECRET =
  process.env.JWT_SECRET ?? 'openapi-export-only-secret-not-used-in-production';
process.env.NODE_ENV = process.env.NODE_ENV ?? 'test';

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  try {
    setupApp(app);
    await app.init();
    const document = createOpenApiDocument(app);
    const outputPath = path.join(__dirname, '..', 'openapi.json');
    writeFileSync(outputPath, JSON.stringify(document, null, 2) + '\n', 'utf8');
    console.log(`OpenAPI document written to ${outputPath}`);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error('OpenAPI export failed', error);
  process.exit(1);
});
