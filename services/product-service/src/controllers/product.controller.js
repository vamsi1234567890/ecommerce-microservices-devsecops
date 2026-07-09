const Product = require('../models/product.model');
const Category = require('../models/category.model');
const cache = require('../repositories/cache.repository');
const { NotFoundError } = require('@ecommerce/shared');

async function listProducts(req, res, next) {
  try {
    const { page = 1, limit = 20, search, brand, sort = '-createdAt' } = req.query;
    const query = { active: true };
    if (brand) query.brand = brand;
    if (search) query.$text = { $search: search };
    const cacheKey = `products:${JSON.stringify({ page, limit, search, brand, sort })}`;
    const cached = await cache.getJson(cacheKey);
    if (cached) return res.json(cached);
    const products = await Product.find(query).sort(sort).skip((Number(page) - 1) * Number(limit)).limit(Math.min(Number(limit), 100)).lean();
    const body = { products };
    await cache.setJson(cacheKey, body, 60);
    return res.json(body);
  } catch (error) {
    next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const cacheKey = `product:${req.params.id}`;
    const cached = await cache.getJson(cacheKey);
    if (cached) return res.json(cached);
    const product = await Product.findById(req.params.id).lean();
    if (!product) throw new NotFoundError('Product not found');
    const body = { product };
    await cache.setJson(cacheKey, body, 300);
    return res.json(body);
  } catch (error) {
    next(error);
  }
}

async function getBySlug(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug, active: true }).lean();
    if (!product) throw new NotFoundError('Product not found');
    res.json({ product });
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    await cache.del('products:*');
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) throw new NotFoundError('Product not found');
    await cache.del('products:*');
    await cache.del(`product:${req.params.id}`);
    res.json({ product });
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
    if (!product) throw new NotFoundError('Product not found');
    await cache.del('products:*');
    await cache.del(`product:${req.params.id}`);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function listCategories(_req, res, next) {
  try {
    res.json({ categories: await Category.find().lean() });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    res.status(201).json({ category: await Category.create(req.body) });
  } catch (error) {
    next(error);
  }
}

module.exports = { listProducts, getProduct, getBySlug, createProduct, updateProduct, deleteProduct, listCategories, createCategory };
