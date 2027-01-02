PostgreSQL with the **pgvector** extension keeps business data and embeddings in one database. One SQL query can then filter by customer and search by meaning.

## What to know

**Set up and connect**

- Allow the extension on the server (`azure.extensions`), then run `CREATE EXTENSION vector` in **each** database.
- In Python, `psycopg` connects. Pass values as parameters (`%s`), never by joining strings.
- With Microsoft Entra ID, a token takes the place of the password. Tokens run out, so get a new one in time.
- Opening a connection is expensive. The built-in **PgBouncer** pools connections on port 6432. It isn't available on Burstable.

**Tables**

- The column type is `vector(1536)`, with the number of dimensions of your model. Without the number, you can't index it.
- Use real types for what you filter on, such as `date` or `uuid`. `jsonb` suits data with a changing shape.

**Distance and index**

| Operator | Distance | Operator class |
|---|---|---|
| `<=>` | Cosine | `vector_cosine_ops` |
| `<->` | Euclidean | `vector_l2_ops` |
| `<#>` | Negative inner product | `vector_ip_ops` |

- The operator in the query must match the class of the index. If not, the index isn't used.
- Without an index, the search is exact but slow.
- **IVFFlat** builds fast and uses less memory. Load the data first, because it learns from it. **HNSW** finds better results at the same speed, but takes more time and memory to build. **DiskANN** is a third choice for large sets.
- More `probes` (IVFFlat) or `ef_search` (HNSW) find more of the right rows, and take longer.
- For vectors of length 1, inner product is the cheapest to compute. `halfvec` halves the storage.
- HNSW and IVFFlat take up to 2,000 dimensions with `vector`.

**Server**

- Vector work needs memory first, so **Memory Optimized** fits well. Burstable is for tests.
- Building an index goes faster if it fits in `maintenance_work_mem`.

## Worked example

Find the five closest chunks for one customer, from this year only.

```sql
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON chunks (customer_id);

SELECT id, body
FROM chunks
WHERE customer_id = %s AND published >= '2026-01-01'
ORDER BY embedding <=> %s::vector
LIMIT 5;
```

Then the app puts the five texts into the prompt and asks the model to answer only from them. The filter comes from the signed-in user, not from the question. The query is slow at first. `EXPLAIN ANALYZE` shows a sequential scan: an older index used `vector_l2_ops`, which doesn't fit `<=>`.

## How to decide

> Slow search: run `EXPLAIN ANALYZE` first. No index used: fix the operator, the class or the filter. Index used and still slow: look at memory. Fast but wrong rows: raise `probes` or `ef_search`.

## Common trap

Using `SET` for a search option through PgBouncer. In transaction mode, the next transaction may get another connection. Use `SET LOCAL` inside the same transaction as the query.

## Try it

Write the table, the indexes and the query for support tickets: search by meaning, for one product, only closed tickets. Say why you chose each index.
