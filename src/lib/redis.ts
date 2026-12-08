import 'server-only';
import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { setRedisClient, type RedisClient } from '@/lib/security';

let initialized = false;

/** Configure shared rate-limit storage when Upstash credentials are available. */
export function initRedis(): void {
  if (initialized) return;

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    console.warn('[redis] Upstash is not configured; rate limiting uses per-instance memory.');
    initialized = true;
    return;
  }

  const parsedUrl = z.url().safeParse(url);
  if (!parsedUrl.success) {
    console.error('[redis] UPSTASH_REDIS_REST_URL is invalid; falling back to per-instance memory.');
    initialized = true;
    return;
  }

  const redis = new Redis({ url: parsedUrl.data, token });
  const client: RedisClient = {
    get: (key) => redis.get<string>(key),
    async set(key, value, options) {
      if (options?.EX) await redis.set(key, value, { ex: options.EX });
      else await redis.set(key, value);
    },
    incr: (key) => redis.incr(key),
    async expire(key, seconds) {
      await redis.expire(key, seconds);
    },
    async del(key) {
      await redis.del(key);
    },
  };

  setRedisClient(client);
  initialized = true;
  console.info('[redis] distributed rate limiting configured.');
}
