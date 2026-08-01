/**
 * controllers/categoryController.js — Category CRUD
 */

const asyncHandler = require('express-async-handler');
const Category     = require('../models/Category');
const Product      = require('../models/Product');
const { cloudinary } = require('../config/cloudinary');

// ─── @route   GET /api/categories ─────────────────────────────────────────────
// ─── @access  Public
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .populate('parent', 'name slug')
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  // Attach product counts
  const withCounts = await Promise.all(
    categories.map(async (cat) => {
      const count = await Product.countDocuments({ category: cat._id, isActive: true });
      return { ...cat, productCount: count };
    })
  );

  res.json({ success: true, categories: withCounts });
});

// ─── @route   GET /api/categories/:id ─────────────────────────────────────────
// ─── @access  Public
const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    $or: [{ _id: req.params.id }, { slug: req.params.id }],
    isActive: true,
  }).populate('parent', 'name slug');

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.json({ success: true, category });
});

// ─── @route   POST /api/categories ────────────────────────────────────────────
// ─── @access  Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, parent, sortOrder } = req.body;

  const image = req.file
    ? { url: req.file.path || `/uploads/${req.file.filename}`, publicId: req.file.filename || '' }
    : undefined;

  const category = await Category.create({
    name,
    description,
    parent: parent || null,
    sortOrder: sortOrder || 0,
    ...(image && { image }),
  });

  res.status(201).json({ success: true, category });
});

// ─── @route   PUT /api/categories/:id ─────────────────────────────────────────
// ─── @access  Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const { name, description, parent, sortOrder, isActive } = req.body;

  if (name        !== undefined) category.name      = name;
  if (description !== undefined) category.description = description;
  if (parent      !== undefined) category.parent    = parent || null;
  if (sortOrder   !== undefined) category.sortOrder = sortOrder;
  if (isActive    !== undefined) category.isActive  = isActive;

  if (req.file) {
    if (category.image?.publicId) {
      await cloudinary.uploader.destroy(category.image.publicId).catch(() => {});
    }
    category.image = {
      url:      req.file.path || `/uploads/${req.file.filename}`,
      publicId: req.file.filename || '',
    };
  }

  await category.save();

  res.json({ success: true, category });
});

// ─── @route   DELETE /api/categories/:id ──────────────────────────────────────
// ─── @access  Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // Prevent deletion if products are assigned
  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    res.status(400);
    throw new Error(`Cannot delete category with ${productCount} assigned products. Reassign products first.`);
  }

  if (category.image?.publicId) {
    await cloudinary.uploader.destroy(category.image.publicId).catch(() => {});
  }

  await category.deleteOne();

  res.json({ success: true, message: 'Category deleted successfully' });
});

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
