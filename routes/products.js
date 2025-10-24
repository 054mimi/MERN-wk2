const express = require('express');
const Product = require('../models/schema');
const router = express.Router();
const { NotFoundError, ValidationError } = require('../utils/errors');

// 🟢 GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
});

// 🟢 GET product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id }); // using custom id
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product', error: error.message });
  }
});

// 🟢 POST create a product
router.post('/', async (req, res) => {
  try {
    const { name, description, price, category, inStock } = req.body;
    const newProduct = new Product({ name, description, price, category, inStock });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
});

// 🟢 PUT update a product
router.put('/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: 'Error updating product', error: error.message });
  }
});

// 🟢 DELETE a product
router.delete('/:id', async (req, res) => {
  try {
    const deletedProduct = await Product.findOneAndDelete({ id: req.params.id });
    if (!deletedProduct) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting product', error: error.message });
  }
});

// GET all products with optional filtering and pagination
router.get('/', async (req, res) => {
  try {
    const { category, page = 1, limit = 5, search } = req.query;

    // Build filter object dynamically
    let filter = {};
    if (category) filter.category = category;

    // Add search by name
    if (search) {
      filter.name = { $regex: search, $options: 'i' }; // case-insensitive
    }

    // Pagination calculation
    const skip = (page - 1) * limit;

    // Fetch products
    const products = await Product.find(filter)
      .skip(skip)
      .limit(Number(limit));

    // Count total for pagination info
    const total = await Product.countDocuments(filter);

    res.json({
      total,
      currentPage: Number(page),
      totalPages: Math.ceil(total / limit),
      products,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET product statistics
router.get('/stats/category', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      totalCategories: stats.length,
      stats,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
