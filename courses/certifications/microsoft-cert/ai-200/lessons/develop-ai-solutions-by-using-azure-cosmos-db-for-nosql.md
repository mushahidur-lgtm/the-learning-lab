Azure Cosmos DB for NoSQL stores JSON items and spreads them over partitions. You pay in **Request Units (RUs)**, and the way you store and read decides how many.

## What to know

**Partitions and reads**

- The **partition key** decides where an item lives. Choose one with many values that your queries use. You can't change it later without moving the data to a new container.
- The cheapest read is a **point read**: `read_item` with the ID and the partition key. A query that filters on both is still a query, and costs more.
- A query without the partition key may visit every partition.
- Each answer reports its **request charge**. Measure before you tune.

**Index and consistency**

- By default every property is indexed. Leaving out paths you never search makes **writes** cheaper.
- Sorting by two or more properties needs a **composite index** in the same order.
- There are five consistency levels: strong, bounded staleness, **session** (the default), consistent prefix and eventual. Reads with the first two cost about twice as much. With session, a user sees their own writes.

**Vectors**

| Index | Use |
|---|---|
| `flat` | Exact, for small vectors (up to 505 dimensions) |
| `quantizedFlat` | Compressed, for smaller sets or narrow filters |
| `diskANN` | Approximate, for large sets |

- A container needs a **vector policy** (path, dimensions, distance) and a vector index.
- Leave the vector's path out of the normal index, or each insert costs more.
- Always use `TOP` with `VectorDistance`, and filter with `WHERE`.

**Change feed**

- It lists new and changed items. In its usual mode it shows no deletions, so mark an item as deleted instead.
- The **change feed processor** shares the work between workers and remembers its place in a **lease container**. It delivers **at least once**.
- The library exists for .NET and Java. In Python, use a **Functions trigger**, or read the feed yourself with the pull model.

## Worked example

A company stores manual pages in chunks. Each customer may see only their own.

```python
results = container.query_items(
    query="""SELECT TOP 5 c.id, c.text,
             VectorDistance(c.embedding, @v) AS score
             FROM c WHERE c.docType = 'manual'
             ORDER BY VectorDistance(c.embedding, @v)""",
    parameters=[{"name": "@v", "value": question_vector}],
    partition_key=customer_id,
)
```

The partition key is the customer. So each search stays in one partition, costs less and can't return another customer's pages. When a page changes, a function with a Cosmos DB trigger makes its embedding again. It writes the vectors to a second container, so that its own write doesn't start it once more.

## How to decide

> Costly reads? Check in this order: can it be a point read, does it use the partition key, does the index fit, is the consistency stronger than needed.

## Common trap

Choosing a key with few values, such as country. Most of the traffic then hits one partition, which reaches its limit while the others sleep.

## Try it

Design an item for a document chunk: ID, partition key, text, embedding and metadata. Then write which paths you'd leave out of the index, and why.
