const Redis = require('ioredis');
require('dotenv').config();

const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    },
    maxRetriesPerRequest: 3
});

redis.on('error', (err) => {
    console.error('Redis connection error:', err);
});

redis.on('connect', () => {
    console.log('Redis connected successfully');
});

const cacheGet = async (key) => {
    try {
        const data = await redis.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Cache get error:', error);
        return null;
    }
};

const cacheSet = async (key, value, ttl = 3600) => {
    try {
        await redis.setex(key, ttl, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error('Cache set error:', error);
        return false;
    }
};

const cacheDel = async (key) => {
    try {
        await redis.del(key);
        return true;
    } catch (error) {
        console.error('Cache delete error:', error);
        return false;
    }
};

const incrementCounter = async (key, ttl = 86400) => {
    try {
        const count = await redis.incr(key);
        if (count === 1) {
            await redis.expire(key, ttl);
        }
        return count;
    } catch (error) {
        console.error('Counter increment error:', error);
        return 0;
    }
};

module.exports = {
    redis,
    cacheGet,
    cacheSet,
    cacheDel,
    incrementCounter
};
