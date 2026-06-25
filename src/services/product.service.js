const Product = require('../models/Product');

/**
 * Retrieves products based on keyset pagination and snapshot strategy.
 */
const getProducts = async ({
  limit = 10,
  category,
  snapshot,
  cursorUpdatedAt,
  cursorId,
}) => {
  // 1. Initialize query object
  const query = {};

  // 2. Snapshot Strategy: Only show docs created/updated before the snapshot timestamp
  // This prevents new inserts from shifting positions and causing duplicates.
  const snapshotDate = snapshot ? new Date(snapshot) : new Date();
  query.updatedAt = { $lte: snapshotDate };

  // 3. Category Filter
  if (category) {
    query.category = category;
  }

  // 4. Keyset Pagination (After Cursor Logic)
  // Logic: (updatedAt < cursorUpdatedAt) OR (updatedAt == cursorUpdatedAt AND _id < cursorId)
  // Since we sort by { updatedAt: -1, _id: -1 }
  if (cursorUpdatedAt && cursorId) {
    const cursorDate = new Date(cursorUpdatedAt);
    query.$or = [
      { updatedAt: { $lt: cursorDate } },
      {
        updatedAt: cursorDate,
        _id: { $lt: cursorId },
      },
    ];
  }

  // 5. Fetch products
  // We fetch limit + 1 to check if there are more results (hasMore)
  const products = await Product.find(query)
    .sort({ updatedAt: -1, _id: -1 })
    .limit(limit + 1)
    .lean();

  const hasMore = products.length > limit;
  const resultProducts = hasMore ? products.slice(0, limit) : products;

  // 6. Generate next cursor
  let nextCursor = null;
  if (hasMore) {
    const lastProduct = resultProducts[resultProducts.length - 1];
    nextCursor = {
      updatedAt: lastProduct.updatedAt,
      _id: lastProduct._id,
    };
  }

  return {
    products: resultProducts,
    nextCursor,
    snapshot: snapshotDate.toISOString(),
    hasMore,
  };
};

module.exports = { getProducts };
