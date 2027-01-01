Azure Managed Redis keeps data in memory for very fast reads. In AI apps it caches answers and searches vectors.

## What to know

- Cache-aside: look in the cache, read the database on a miss, then store the result.
- Set an expiry (TTL) on everything that can become out of date.
- Invalidate when the source changes: delete the key, or use a new version in its name.
- A semantic cache returns a stored answer for a similar question. Set the similarity limit carefully.
- Vector search needs the RediSearch module. With Redis 7.4 you must turn it on when you create the instance. Redis 8.2 (preview) already includes it.
- FLAT is exact and suits small sets. HNSW is approximate and suits large ones.

## How to decide

> Must be right this second: read the source. Can be a minute old: cache with a short TTL.

## Common trap

Sharing a semantic cache between customers. One could receive another's answer.

## Try it

Choose keys, TTLs and invalidation for product details, prices and chat answers.
