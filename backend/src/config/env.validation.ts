import * as Joi from 'joi';

/**
 * Environment validated once at startup (fail fast).
 * Keys are read elsewhere via ConfigService.get<string>('<KEY>').
 */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(3000),
  DATABASE_PATH: Joi.string().default('./data/nobzo.db'),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_ISSUER: Joi.string().default('nobzo-property-hub'),
  JWT_AUDIENCE: Joi.string().default('nobzo-property-hub-api'),
  CORS_ORIGIN: Joi.string().default('*'),
});
