const Module = require('../models/Module');

// @desc    Get all modules (optionally filter by projectId or riskLevel)
// @route   GET /api/modules
const getModules = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.riskLevel) filter.riskLevel = req.query.riskLevel;

    const modules = await Module.find(filter)
      .populate('projectId', 'name')
      .populate('maintainers', 'name email role jobTitle')
      .sort({ busFactorScore: 1, createdAt: -1 });

    res.json(modules);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new module
// @route   POST /api/modules
const createModule = async (req, res, next) => {
  try {
    const { projectId, name, description, criticality, maintainers } = req.body;
    if (!projectId || !name) {
      res.status(400);
      return next(new Error('projectId and name are required'));
    }

    const mod = new Module({
      projectId,
      name,
      description,
      criticality,
      maintainers: maintainers || [],
    });

    await mod.save();
    const populated = await mod.populate([
      { path: 'projectId', select: 'name' },
      { path: 'maintainers', select: 'name email role jobTitle' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update module or maintainers (auto-recalculates Bus Factor Score)
// @route   PUT /api/modules/:id
const updateModule = async (req, res, next) => {
  try {
    const mod = await Module.findById(req.params.id);
    if (!mod) {
      res.status(404);
      return next(new Error('Module not found'));
    }

    const { name, description, criticality, maintainers } = req.body;
    if (name !== undefined) mod.name = name;
    if (description !== undefined) mod.description = description;
    if (criticality !== undefined) mod.criticality = criticality;
    if (maintainers !== undefined) mod.maintainers = maintainers;

    await mod.save(); // Triggers pre('save') Bus Factor calculation
    const populated = await mod.populate([
      { path: 'projectId', select: 'name' },
      { path: 'maintainers', select: 'name email role jobTitle' },
    ]);

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a module
// @route   DELETE /api/modules/:id
const deleteModule = async (req, res, next) => {
  try {
    const mod = await Module.findById(req.params.id);
    if (!mod) {
      res.status(404);
      return next(new Error('Module not found'));
    }
    await mod.deleteOne();
    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getModules, createModule, updateModule, deleteModule };