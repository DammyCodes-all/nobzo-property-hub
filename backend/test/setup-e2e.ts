// Runs before the e2e spec imports the app (see jest-e2e.json setupFiles),
// so the in-memory database and a test-only JWT secret are in place before
// ConfigModule validates the environment.
process.env.NODE_ENV = 'test';
process.env.DATABASE_PATH = ':memory:';
process.env.JWT_SECRET = 'e2e-only-secret-that-is-at-least-32-characters';
process.env.JWT_ISSUER = 'nobzo-property-hub';
process.env.JWT_AUDIENCE = 'nobzo-property-hub-api';
process.env.CORS_ORIGIN = '*';
