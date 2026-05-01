import dotenv from 'dotenv';
dotenv.config();

export const config = {
  appName: process.env.APP_NAME || 'Hangman Game API',
  appVersion: process.env.APP_VERSION || '1.0.0',
  environment: process.env.ENVIRONMENT || 'development',
  apiV1Prefix: process.env.API_V1_PREFIX || '/api/v1',
  port: parseInt(process.env.PORT || '8000', 10),

  databaseUrl: (process.env.DATABASE_URL || '').replace('postgresql+asyncpg://', 'postgresql://'),
  databasePoolSize: parseInt(process.env.DATABASE_POOL_SIZE || '20', 10),

  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379/0',

  corsOrigins: (() => {
    const raw = process.env.CORS_ORIGINS || '';
    try {
      return JSON.parse(raw) as string[];
    } catch {
      return raw.split(',').filter(Boolean);
    }
  })(),

  maxAttempts: parseInt(process.env.MAX_ATTEMPTS || '6', 10),
};
