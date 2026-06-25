const Product = require('../models/Product');

/**
 * Seeds the database with a specified number of products.
 * Uses batch processing and insertMany for performance.
 */
const seedProducts = async (count = 200000) => {
  // Clear existing products to ensure a fresh starts
  await Product.deleteMany({});
  console.log('Cleared existing products');

  const categories = ['Electronics', 'Clothing', 'Home Kitchen', 'Books', 'Toys Games', 'Sports Outdoors', 'Beauty Personal Care'];
  const batchSize = 10000;
  let totalInserted = 0;

  for (let i = 0; i < count; i += batchSize) {
    const products = [];
    const currentBatchSize = Math.min(batchSize, count - i);

    for (let j = 0; j < currentBatchSize; j++) {
      const now = new Date();
      // Introduce slight staggering in updatedAt to help test keyset pagination
      // In a real scenario, these might be close together.
      const timestamp = new Date(now.getTime() - (i + j) * 1000); 

      products.push({
        name: `Premium Product ${i + j + 1}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        price: parseFloat((Math.random() * 500 + 10).toFixed(2)),
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }

    // use insertMany with ordered: false for better performance if validation isn't critical per doc
    await Product.insertMany(products, { ordered: false });
    totalInserted += currentBatchSize;
    console.log(`Progress: ${totalInserted} / ${count} products seeded.`);
  }

  return totalInserted;
};

module.exports = { seedProducts };
