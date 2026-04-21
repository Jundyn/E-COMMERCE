const express = require('express');
const router = express.Router();
const { getUsers, deleteUser, updateUser, getDashboardStats } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, admin, getUsers);
router.get('/stats', protect, admin, getDashboardStats);
router.route('/:id').delete(protect, admin, deleteUser).put(protect, admin, updateUser);

module.exports = router;
