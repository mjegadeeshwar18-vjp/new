const express = require('express');
const { getDashboardData, verifyPAN, verifyOTP } = require('../controllers/usersController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', protect, getDashboardData);
router.post('/kyc/pan', protect, verifyPAN);
router.post('/kyc/otp', protect, verifyOTP);

module.exports = router;