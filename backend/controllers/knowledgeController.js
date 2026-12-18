const KnowledgeDoc = require('../models/KnowledgeDoc');

// @desc    Get knowledge docs & danger zones (supports search & filter)
// @route   GET /api/knowledge
const getKnowledgeDocs = async (req, res, next) => {
  try {
    const { moduleId, type, severity, search } = req.query;
    const filter = {};

    if (moduleId) filter.moduleId = moduleId;
    if (type) filter.type = type;
    if (severity) filter.severity = severity;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const docs = await KnowledgeDoc.find(filter)
      .populate('moduleId', 'name riskLevel busFactorScore')
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });

    res.json(docs);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a knowledge doc or danger zone
// @route   POST /api/knowledge
const createKnowledgeDoc = async (req, res, next) => {
  try {
    const { moduleId, title, type, severity, content, tags } = req.body;
    if (!moduleId || !title || !content) {
      res.status(400);
      return next(new Error('moduleId, title, and content are required'));
    }

    const doc = await KnowledgeDoc.create({
      moduleId,
      title,
      type,
      severity,
      content,
      tags: tags || [],
      author: req.user._id,
    });

    const populated = await doc.populate([
      { path: 'moduleId', select: 'name riskLevel' },
      { path: 'author', select: 'name email role' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a knowledge doc
// @route   DELETE /api/knowledge/:id
const deleteKnowledgeDoc = async (req, res, next) => {
  try {
    const doc = await KnowledgeDoc.findById(req.params.id);
    if (!doc) {
      res.status(404);
      return next(new Error('Document not found'));
    }
    await doc.deleteOne();
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getKnowledgeDocs, createKnowledgeDoc, deleteKnowledgeDoc };