const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { validateSeed, validateProductsQuery } = require('../middlewares/validation');

// Seeding endpoint
router.post('/seed', validateSeed, productController.seedProducts);

// Product browsing endpoint
router.get('/products', validateProductsQuery, productController.getProducts);

module.exports = router;
