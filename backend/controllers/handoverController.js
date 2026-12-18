const Handover = require('../models/Handover');
const Module = require('../models/Module');

// @desc    Get all handover checklists
// @route   GET /api/handovers
const getHandovers = async (req, res, next) => {
  try {
    const handovers = await Handover.find()
      .populate('departingUser', 'name email jobTitle')
      .populate('assignedTo', 'name email jobTitle')
      .populate('items.moduleId', 'name riskLevel busFactorScore')
      .sort({ createdAt: -1 });

    res.json(handovers);
  } catch (error) {
    next(error);
  }
};

// @desc    Auto-generate handover plan from a departing developer's modules
// @route   POST /api/handovers/generate
const generateHandover = async (req, res, next) => {
  try {
    const { departingUserId, assignedToId, notes } = req.body;
    if (!departingUserId || !assignedToId) {
      res.status(400);
      return next(new Error('departingUserId and assignedToId are required'));
    }

    const ownedModules = await Module.find({ maintainers: departingUserId });
    if (ownedModules.length === 0) {
      res.status(400);
      return next(new Error('This developer is not maintaining any modules'));
    }

    const items = ownedModules.map((mod) => ({
      moduleId: mod._id,
      taskTitle: `Transfer ownership, runbooks & danger zones for "${mod.name}"`,
      isCompleted: false,
    }));

    const handover = await Handover.create({
      departingUser: departingUserId,
      assignedTo: assignedToId,
      items,
      notes: notes || '',
    });

    const populated = await handover.populate([
      { path: 'departingUser', select: 'name email jobTitle' },
      { path: 'assignedTo', select: 'name email jobTitle' },
      { path: 'items.moduleId', select: 'name riskLevel busFactorScore' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle completion of a handover checklist item
// @route   PATCH /api/handovers/:id/items/:itemId
const toggleHandoverItem = async (req, res, next) => {
  try {
    const handover = await Handover.findById(req.params.id);
    if (!handover) {
      res.status(404);
      return next(new Error('Handover not found'));
    }

    const item = handover.items.id(req.params.itemId);
    if (!item) {
      res.status(404);
      return next(new Error('Checklist item not found'));
    }

    item.isCompleted = !item.isCompleted;
    item.completedAt = item.isCompleted ? new Date() : null;

    const allDone = handover.items.every((i) => i.isCompleted);
    const someDone = handover.items.some((i) => i.isCompleted);
    handover.status = allDone ? 'completed' : someDone ? 'in_progress' : 'pending';

    await handover.save();
    res.json(handover);
  } catch (error) {
    next(error);
  }
};

module.exports = { getHandovers, generateHandover, toggleHandoverItem };