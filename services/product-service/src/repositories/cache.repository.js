const redisFactory = require('../config/redis');
const redis = redisFactory();

async function getJson(key) {
  if (!redis) return null;
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

async function setJson(key, value, ttlSeconds = 60) {
  if (!redis) return;
  await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
}

async function del(pattern) {
  if (!redis) return;
  const keys = await redis.keys(pattern);
  if (keys.length) await redis.del(keys);
}

module.exports = { getJson, setJson, del };
