
import os
import logging

from upstash_redis import Redis
from fastapi import HTTPException, Request, status

logger = logging.getLogger(__name__)

redis = Redis.from_env()

def rate_limit(name: str, limit: int, seconds: int):
    def decorator(request_handler):
        async def wrapper(request: Request, *args, **kwargs):
            ip = request.client.host if request.client else "unknown"
            key = f"rate-limit:{name}:{ip}"

            try:
                count = redis.incr(key)

                if count == 1:
                    redis.expire(key, seconds)

                if count > limit:
                    raise HTTPException(
                        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                        detail="Too many requests. Please try again later.",
                    )

            except HTTPException:
                raise
            except Exception:
                logger.exception("Redis rate-limit check failed")
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail="Something went wrong. Please try again later.",
                )

            return await request_handler(request, *args, **kwargs)

        return wrapper
    return decorator
