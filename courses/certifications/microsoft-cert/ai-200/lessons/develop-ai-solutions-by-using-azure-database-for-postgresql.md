PostgreSQL with the pgvector extension keeps your business data and embeddings in one database.

## What to know

- Allow the extension on the server, then run `CREATE EXTENSION vector`.
- Match `vector(n)` to your embedding model's dimensions.
- `<->` is Euclidean distance, `<=>` is cosine and `<#>` is negative inner product. The index must use the same measure as the query.
- HNSW gives fast, accurate searches, but uses more memory and builds slowly. IVFFlat builds faster and should be made after loading data. DiskANN is an Azure option for large sets.
- For RAG, filter on metadata such as customer or date, then order by distance and limit the results.
- Keep the index in memory. Vector work often needs memory more than processor power.
- Use connection pooling (PgBouncer), because opening connections is expensive.

## How to decide

> Slow search? Use `EXPLAIN ANALYZE` to check that the index is used, then look at memory, then tune it.

## Common trap

An index for cosine distance with a query that uses Euclidean. The index is ignored.

## Try it

Write a table and query that find the five closest chunks for one customer.
