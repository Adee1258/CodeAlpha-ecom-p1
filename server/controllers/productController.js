/**
 * controllers/productController.js — Product CRUD + Search + Filter
 */

const asyncHandler = require('express-async-handler');
const Product      = require('../models/Product');
const { cloudinary } = require('../config/cloudinary');

// ─── Helper: build filter query from req.query ────────────────────────────────
const buildFilterQuery = (query) => {
  const filter = { isActive: true };

  // Category filter
  if (query.category) filter.category = query.category;

  // Brand filter
  if (query.brand) filter.brand = { $regex: query.brand, $options: 'i' };

  // Price range
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  // Rating filter
  if (query.minRating) {
    filter['ratings.average'] = { $gte: Number(query.minRating) };
  }

  // Featured
  if (query.featured === 'true') filter.isFeatured = true;

  // In-stock only
  if (query.inStock === 'true') filter.stock = { $gt: 0 };

  // Full-text search
  if (query.search) {
    filter.$text = { $search: query.search };
  }

  return filter;
};

// ─── @route   GET /api/products ───────────────────────────────────────────────
// ─── @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page     = Math.max(1, parseInt(req.query.page)  || 1);
  const limit    = Math.min(50, parseInt(req.query.limit) || 12);
  const skip     = (page - 1) * limit;
  const filter   = buildFilterQuery(req.query);

  // Sort
  const sortMap = {
    newest:      { createdAt: -1 },
    oldest:      { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc':{ price: -1 },
    popular:     { soldCount: -1 },
    rating:      { 'ratings.average': -1 },
  };
  const sort = sortMap[req.query.sort] || { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page,
    pages: Math.ceil(total / limit),
    limit,
    products,
  });
});

// ─── @route   GET /api/products/featured ──────────────────────────────────────
// ─── @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit    = parseInt(req.query.limit) || 8;
  const products = await Product.find({ isFeatured: true, isActive: true })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  res.json({ success: true, products });
});

// ─── @route   GET /api/products/:id ───────────────────────────────────────────
// ─── @access  Public (accepts both id and slug)
const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Try finding by slug first, then by _id
  let product = await Product.findOne({ slug: id, isActive: true })
    .populate('category', 'name slug');

  if (!product) {
    product = await Product.findOne({ _id: id, isActive: true })
      .populate('category', 'name slug');
  }

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Get related products (same category, exclude current)
  const related = await Product.find({
    category: product.category._id,
    _id:      { $ne: product._id },
    isActive: true,
  })
    .select('name images price discountPrice ratings slug')
    .limit(4)
    .lean();

  res.json({ success: true, product, related });
});

// ─── @route   POST /api/products ──────────────────────────────────────────────
// ─── @access  Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name, description, shortDescription, price, discountPrice,
    category, brand, stock, sku, tags, isFeatured, weight, dimensions, variants,
  } = req.body;

  // Handle uploaded images
  const images = [];
  if (req.files && req.files.length > 0) {
    req.files.forEach((file) => {
      images.push({
        url:      file.path || `/uploads/${file.filename}`,
        publicId: file.filename || '',
        alt:      name,
      });
    });
  }

  const product = await Product.create({
    name, description, shortDescription, price, discountPrice,
    category, brand, stock, sku,
    tags:       tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
    isFeatured: isFeatured === 'true' || isFeatured === true,
    weight,
    dimensions: dimensions ? JSON.parse(dimensions) : undefined,
    variants:   variants   ? JSON.parse(variants)   : [],
    images,
  });

  await product.populate('category', 'name slug');

  res.status(201).json({ success: true, product });
});

// ─── @route   PUT /api/products/:id ───────────────────────────────────────────
// ─── @access  Admin
const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const updatableFields = [
    'name', 'description', 'shortDescription', 'price', 'discountPrice',
    'category', 'brand', 'stock', 'sku', 'isFeatured', 'isActive', 'weight',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  if (req.body.tags) {
    product.tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : req.body.tags.split(',').map((t) => t.trim());
  }

  if (req.body.dimensions) product.dimensions = JSON.parse(req.body.dimensions);
  if (req.body.variants)   product.variants   = JSON.parse(req.body.variants);

  // Handle new image uploads (append to existing)
  if (req.files && req.files.length > 0) {
    req.files.forEach((file) => {
      product.images.push({
        url:      file.path || `/uploads/${file.filename}`,
        publicId: file.filename || '',
        alt:      product.name,
      });
    });
  }

  await product.save();
  await product.populate('category', 'name slug');

  res.json({ success: true, product });
});

// ─── @route   DELETE /api/products/:id/images/:imageId ────────────────────────
// ─── @access  Admin
const deleteProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  const img = product.images.id(req.params.imageId);
  if (!img)  { res.status(404); throw new Error('Image not found'); }

  if (img.publicId) {
    await cloudinary.uploader.destroy(img.publicId).catch(() => {});
  }

  product.images = product.images.filter(
    (i) => i._id.toString() !== req.params.imageId
  );
  await product.save();

  res.json({ success: true, message: 'Image deleted', images: product.images });
});

// ─── @route   DELETE /api/products/:id ────────────────────────────────────────
// ─── @access  Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Delete all cloudinary images
  const deletions = product.images
    .filter((img) => img.publicId)
    .map((img) => cloudinary.uploader.destroy(img.publicId));
  await Promise.allSettled(deletions);

  await product.deleteOne();

  res.json({ success: true, message: 'Product deleted successfully' });
});

// ─── @route   GET /api/products/search ────────────────────────────────────────
// ─── @access  Public
const searchProducts = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) { return res.json({ success: true, products: [] }); }

  const products = await Product.find(
    { $text: { $search: q }, isActive: true },
    { score: { $meta: 'textScore' } }
  )
    .populate('category', 'name slug')
    .sort({ score: { $meta: 'textScore' } })
    .limit(20)
    .lean();

  res.json({ success: true, products });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProductImage,
  deleteProduct,
  searchProducts,
};
