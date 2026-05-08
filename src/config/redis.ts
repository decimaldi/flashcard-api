import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

let redis: Redis;

try {
  redis = new Redis(redisUrl, {
    retryStrategy: (times: number) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

  redis.on('connect', () => {
    console.log('Redis client connected');
  });

  redis.on('error', (err) => {
    console.error('Redis client error:', err.message);
  });
} catch (error) {
  console.log('Redis not available - caching disabled');
  redis = null as any;
}

export const redisClient = redis;

export const cacheGet = async (key: string): Promise<any | null> => {
  if (!redis) return null;
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
};

export const cacheSet = async (key: string, data: any, ttl: number = 3600): Promise<void> => {
  if (!redis) return;
  try {
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch {}
};

export const cacheDel = async (key: string): Promise<void> => {
  if (!redis) return;
  try {
    await redis.del(key);
  } catch {}
};

export const cacheExists = async (key: string): Promise<boolean> => {
  if (!redis) return false;
  try {
    const result = await redis.exists(key);
    return result === 1;
  } catch { return false; }
};

export default redis;
