const express = require('express');
const router = express.Router();
const {
  getHandovers,
  generateHandover,
  toggleHandoverItem,
} = require('../controllers/handoverController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getHandovers);
router.post('/generate', protect, generateHandover);
router.patch('/:id/items/:itemId', protect, toggleHandoverItem);

module.exports = router;