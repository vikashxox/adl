const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');

router.post('/request-otp', authLimiter, authController.requestOTP);
router.post('/verify-otp', authLimiter, authController.verifyOTP);
router.post('/refresh', authController.refreshAccessToken);
router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
