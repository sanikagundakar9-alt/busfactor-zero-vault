const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  simulateDeveloperExit,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, getDashboardStats);
router.get('/simulate-exit/:userId', protect, simulateDeveloperExit);

module.exports = router;