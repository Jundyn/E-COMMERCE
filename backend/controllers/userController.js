const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// @GET /api/users (admin)
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 });
  res.json(users);
});

// @DELETE /api/users/:id (admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) { await user.deleteOne(); res.json({ message: 'User removed' }); }
  else { res.status(404); throw new Error('User not found'); }
});

// @PUT /api/users/:id (admin)
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.isAdmin = Boolean(req.body.isAdmin);
    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, isAdmin: updated.isAdmin });
  } else { res.status(404); throw new Error('User not found'); }
});

// @GET /api/users/stats (admin)
const getDashboardStats = asyncHandler(async (req, res) => {
  const Order = require('../models/Order');
  const Product = require('../models/Product');
  const [userCount, productCount, orderCount, revenue] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { isPaid: true } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
  ]);
  res.json({ users: userCount, products: productCount, orders: orderCount, revenue: revenue[0]?.total || 0 });
});

module.exports = { getUsers, deleteUser, updateUser, getDashboardStats };
