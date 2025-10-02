const express = require('express');
const { getPlatformStats, getRecentUsers } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes in this file are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getRecentUsers);

module.exports = router;