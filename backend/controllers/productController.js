const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = Number(req.query.limit) || 12;
  const page = Number(req.query.page) || 1;
  const keyword = req.query.keyword ? { name: { $regex: req.query.keyword, $options: 'i' } } : {};
  const category = req.query.category ? { category: req.query.category } : {};
  const priceFilter = req.query.minPrice || req.query.maxPrice
    ? { price: { ...(req.query.minPrice && { $gte: Number(req.query.minPrice) }), ...(req.query.maxPrice && { $lte: Number(req.query.maxPrice) }) } }
    : {};
  const sortOptions = { createdAt: -1 };
  if (req.query.sort === 'price_asc') { sortOptions.price = 1; delete sortOptions.createdAt; }
  if (req.query.sort === 'price_desc') { sortOptions.price = -1; delete sortOptions.createdAt; }
  if (req.query.sort === 'rating') { sortOptions.rating = -1; delete sortOptions.createdAt; }

  const filter = { ...keyword, ...category, ...priceFilter };
  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter).sort(sortOptions).limit(pageSize).skip(pageSize * (page - 1));
  res.json({ products, page, pages: Math.ceil(count / pageSize), total: count });
});

// @GET /api/products/featured
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ featured: true }).limit(8);
  res.json(products);
});

// @GET /api/products/categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  res.json(categories);
});

// @GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) res.json(product);
  else { res.status(404); throw new Error('Product not found'); }
});

// @POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const product = new Product({
    name: 'Sample Product', description: 'Sample description',
    price: 0, image: '/images/sample.jpg', category: 'Sample',
    brand: 'Sample Brand', stock: 0,
  });
  const created = await product.save();
  res.status(201).json(created);
});

// @PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) {
    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } else { res.status(404); throw new Error('Product not found'); }
});

// @DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product) { await product.deleteOne(); res.json({ message: 'Product removed' }); }
  else { res.status(404); throw new Error('Product not found'); }
});

// @POST /api/products/:id/reviews
const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (product) {
    const alreadyReviewed = product.reviews.find(r => r.user.toString() === req.user._id.toString());
    if (alreadyReviewed) { res.status(400); throw new Error('Product already reviewed'); }
    const review = { user: req.user._id, name: req.user.name, rating: Number(rating), comment };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.reduce((a, r) => a + r.rating, 0) / product.reviews.length;
    await product.save();
    res.status(201).json({ message: 'Review added' });
  } else { res.status(404); throw new Error('Product not found'); }
});

module.exports = { getProducts, getFeaturedProducts, getCategories, getProductById, createProduct, updateProduct, deleteProduct, createProductReview };
