**Azure Managed Redis** keeps data in memory, so reads are very fast. In AI apps it has two jobs: it saves answers that cost time or money, and it searches vectors.

## What to know

**Caching**

- **Cache-aside:** look in the cache. On a miss, read the database and store the result with an expiry time (**TTL**).
- When data changes, **write to the database first, then delete the key**. In the other order, a reader can put the old value back.
- A TTL sets how long a wrong value can live. Choose it by how much harm old data does.
- Cached data can disappear at any time. The app must work without it.
- When memory is full, the default rule removes only keys that **have a TTL**. If no key has one, nothing is removed and writes can fail.

**Semantic cache**

- It stores the question's vector with the answer. A new question that is close enough gets the stored answer, with no call to the model.
- The **distance threshold** decides what is close enough. Smaller is stricter.
- Keep answers apart by customer, user rights, model and prompt version.

**Vector search**

- It needs the **RediSearch** module. With Redis 7.4, you choose modules when you **create** the instance and can't add them later. Redis 8.2, in preview, includes it.
- It works with the Enterprise or non-clustered policy, not with the **OSS** cluster policy.
- **FLAT** compares with every vector: exact, for small sets. **HNSW** is approximate and fast on large ones.
- The index fixes the dimensions and the distance. Use the same embedding model for stored data and questions.

**Connecting**

- Use TLS on port 10000 and Microsoft Entra ID. Keep one client open and share it.

## Worked example

A shop's assistant answers 50,000 questions a day. Many are the same in other words: "When do you close?", "How late are you open?"

```python
value = r.get(key)
if value is None:
    value = load_from_database(product_id)
    r.set(key, value, ex=300)
```

| Data | What the team does |
|---|---|
| Product texts | TTL of a day, and the key is deleted after an edit |
| Price | TTL of a minute, and the final price is always read from the database |
| General answers | Semantic cache, strict threshold, TTL of a few hours |
| Answers about one order | Never in the shared cache |

After a week, one customer was told the wrong return period. Their question was about furniture, the stored answer about clothes. The team made the threshold stricter and added the product group to the filter.

## How to decide

> Must be right this second: read the source. May be a little old: cache it with a TTL. The same question in other words: semantic cache, kept apart by customer.

## Common trap

One semantic cache for all customers. A question such as "Where is my order?" is close to everybody's, and one person gets another's answer.

## Try it

For product details, prices and chat answers, write the key, the TTL and what deletes the entry. Then say what a user would see if each value were an hour old.
