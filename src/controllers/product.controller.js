const seedService = require('../services/seed.service');
const productService = require('../services/product.service');

/**
 * Controller for seeding products.
 */
const seedProducts = async (req, res, next) => {
  try {
    const { count } = req.body;
    const insertedCount = await seedService.seedProducts(count);
    res.status(201).json({
      message: 'Seeding successful',
      count: insertedCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller for fetching products with pagination.
 */
const getProducts = async (req, res, next) => {
  try {
    const {
      limit,
      category,
      snapshot,
      cursorUpdatedAt,
      cursorId,
    } = req.query;

    const result = await productService.getProducts({
      limit: parseInt(limit) || 10,
      category,
      snapshot,
      cursorUpdatedAt,
      cursorId,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  seedProducts,
  getProducts,
};
