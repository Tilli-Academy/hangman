import Redis from 'ioredis';
import { config } from '../config';

let redis: Redis | null = null;

export async function connectRedis(): Promise<void> {
  redis = new Redis(config.redisUrl);
}

export async function disconnectRedis(): Promise<void> {
  if (redis) {
    await redis.quit();
    redis = null;
  }
}
