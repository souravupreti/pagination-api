# Product Pagination API

A production-quality backend implementation for a Full Stack internship take-home assignment. This project demonstrates efficient handling of large datasets (200k+ records) with stable pagination and snapshot strategies.

## Tech Stack
- **Node.js** & **Express.js**
- **MongoDB** with **Mongoose**
- **Joi** for request validation
- **Morgan** for logging

## Features
- **Efficient Seeding**: Bulk insert 200,000 products in batches.
- **Keyset (Cursor) Pagination**: Faster than offset-based pagination for large datasets.
- **Snapshot Isolation**: Stateless snapshot strategy to prevent duplicate products when new items are inserted during browsing.
- **Compound Indexing**: Optimized MongoDB indexes for both filtered and unfiltered browsing.

## Setup Instructions

1. **Clone the repository** (or extract the files).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Create a `.env` file in the root directory (one is provided by default).
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/product_pagination
   ```
4. **Run the Server**:
   ```bash
   node src/app.js
   ```

## API Documentation

### 1. Seed Products
**Endpoint**: `POST /api/seed`  
**Body**:
```json
{
  "count": 200000
}
```
**Description**: Generates and inserts products into the database.

### 2. Browse Products
**Endpoint**: `GET /api/products`  
**Query Parameters**:
- `limit` (default: 10): Number of products per page.
- `category` (optional): Filter by product category.
- `snapshot` (optional): ISO date string for consistent browsing.
- `cursorUpdatedAt` (optional): `updatedAt` value from the last seen product.
- `cursorId` (optional): `_id` value from the last seen product.

**Response**:
```json
{
  "products": [...],
  "nextCursor": {
    "updatedAt": "2026-06-25T08:30:00.000Z",
    "_id": "..."
  },
  "snapshot": "2026-06-25T08:31:00.000Z",
  "hasMore": true
}
```

## Design Decisions

### Why Cursor (Keyset) Pagination?
Traditional `skip()` based pagination becomes extremely slow as the offset increases because the database still has to scan all skipped records. Keyset pagination uses the actual data values (cursor) to jump directly to the next set of results, making it $O(1)$ relative to the page number.

### Duplicate Prevention (Snapshot Strategy)
In a live system, new products are constantly inserted. If a user is browsing and a new product is added at the "top" (newest first), all existing products shift down. Using `skip(10)`, the user would see the 10th product again on page 2.
The **Snapshot Strategy** fixes this by pinning the results to a specific point in time (`updatedAt <= snapshot`). New inserts after this timestamp are ignored for the current browsing session.

### MongoDB Indexes
- `{ updatedAt: -1, _id: -1 }`: This index perfectly matches our sort order and cursor comparison. It allows the database to perform an index scan instead of a full collection sort.
- `{ category: 1, updatedAt: -1, _id: -1 }`: When filtering by category, this compound index ensures that the category filter is applied first, and the remaining results are already sorted by our pagination keys.

### Production Considerations
- **Statelessness**: The server doesn't store session state. The client provides the snapshot and cursor, allowing the system to scale horizontally.
- **Batch Seeding**: Seeding 200k records one-by-one would be too slow. Batching 10k items with `insertMany` significantly reduces network overhead and DB write cycles.

> [!NOTE]
> This snapshot approach provides stable pagination for inserts. However, a true historical snapshot (handling updates to existing records perfectly) would require full MVCC, document versioning, or database-level snapshot reads, which are outside the scope of this implementation.

## Interview Q&A

**Q: Why use `_id` in the cursor along with `updatedAt`?**  
A: `updatedAt` is not guaranteed to be unique. If multiple products have the exact same timestamp, the sort order between them might be inconsistent or items could be skipped. Adding `_id` (which is unique) ensures a deterministic sort order.

**Q: How does the `$or` operator in the query work for pagination?**  
A: It implements the logic: "Show me items with an older timestamp, OR items with the same timestamp but a smaller ID." This ensures we pick up exactly where we left off.

**Q: What happens if the `snapshot` is not provided?**  
A: The server generates one on the first request and returns it. The client should then include this snapshot in subsequent requests to maintain consistency.
