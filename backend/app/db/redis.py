import redis.asyncio as aioredis
from app.config import settings
import logging

logger = logging.getLogger(__name__)

redis_client: aioredis.Redis = None

CACHE_TTL = 300  # 5 minutes


async def connect_to_redis():
    global redis_client
    try:
        redis_client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True
        )
        await redis_client.ping()
        logger.info("Connected to Redis successfully")
    except Exception as e:
        logger.warning(f"Could not connect to Redis: {e}. Caching disabled.")
        redis_client = None


async def close_redis_connection():
    global redis_client
    if redis_client:
        await redis_client.close()
        logger.info("Redis connection closed")


def get_redis():
    return redis_client


async def cache_set(key: str, value: str, ttl: int = CACHE_TTL):
    if redis_client:
        try:
            await redis_client.setex(key, ttl, value)
        except Exception as e:
            logger.warning(f"Redis cache set failed: {e}")


async def cache_get(key: str) -> str | None:
    if redis_client:
        try:
            return await redis_client.get(key)
        except Exception as e:
            logger.warning(f"Redis cache get failed: {e}")
    return None


async def cache_delete(key: str):
    if redis_client:
        try:
            await redis_client.delete(key)
        except Exception as e:
            logger.warning(f"Redis cache delete failed: {e}")


async def cache_delete_pattern(pattern: str):
    if redis_client:
        try:
            keys = await redis_client.keys(pattern)
            if keys:
                await redis_client.delete(*keys)
        except Exception as e:
            logger.warning(f"Redis cache delete pattern failed: {e}")
