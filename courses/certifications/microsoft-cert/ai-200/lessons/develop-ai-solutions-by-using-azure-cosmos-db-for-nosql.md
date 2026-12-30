Cosmos DB stores JSON items across partitions. Design choices show up directly in Request Units (RUs).

## What to know

- Choose a partition key with many values that appears in most queries. A read by ID and partition key is the cheapest.
- Queries across partitions cost more. Check the RU charge in the response.
- Exclude paths you never search from the index, to make writes cheaper.
- Consistency runs from strong, bounded staleness, session (the default) and consistent prefix to eventual. Stronger levels cost more to read.
- Vectors need a vector policy and an index: `flat` is exact with up to 505 dimensions, `quantizedFlat` is compressed, and `diskANN` suits large sets. The last two go up to 4,096.
- Use `VectorDistance` in the query, with `TOP` and filters.
- The change feed processor uses a lease container to share work and remember its place. It is at-least-once, so make handlers idempotent.

## How to decide

> Queries slow or costly? Check the partition key, then the index, then consistency.

## Common trap

Choosing a partition key with few values, such as country. One partition gets most of the traffic.

## Try it

Design an item for a document chunk: ID, partition key, text, embedding and metadata.
