const express = require('express');
const router = express.Router();
const {
  getKnowledgeDocs,
  createKnowledgeDoc,
  deleteKnowledgeDoc,
} = require('../controllers/knowledgeController');
const { protect } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getKnowledgeDocs)
  .post(protect, createKnowledgeDoc);
router.route('/:id').delete(protect, deleteKnowledgeDoc);

module.exports = router;