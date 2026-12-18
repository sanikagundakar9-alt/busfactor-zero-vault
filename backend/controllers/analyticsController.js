const Module = require('../models/Module');
const Project = require('../models/Project');
const KnowledgeDoc = require('../models/KnowledgeDoc');
const User = require('../models/User');

// @desc    Get dashboard summary stats
// @route   GET /api/analytics/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalProjects, totalModules, totalDocs, dangerZones, modules] =
      await Promise.all([
        Project.countDocuments(),
        Module.countDocuments(),
        KnowledgeDoc.countDocuments(),
        KnowledgeDoc.countDocuments({ type: 'danger_zone' }),
        Module.find().populate('maintainers', 'name role'),
      ]);

    const riskBreakdown = { orphaned: 0, critical: 0, medium: 0, low: 0 };
    let totalScore = 0;

    modules.forEach((mod) => {
      riskBreakdown[mod.riskLevel] = (riskBreakdown[mod.riskLevel] || 0) + 1;
      totalScore += mod.busFactorScore;
    });

    const avgBusFactor = totalModules > 0 ? Number((totalScore / totalModules).toFixed(2)) : 0;

    res.json({
      totalProjects,
      totalModules,
      totalDocs,
      dangerZones,
      avgBusFactor,
      riskBreakdown,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Exit Simulator: What happens if a specific developer leaves?
// @route   GET /api/analytics/simulate-exit/:userId
const simulateDeveloperExit = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const dev = await User.findById(userId).select('name email jobTitle role');
    if (!dev) {
      res.status(404);
      return next(new Error('Developer not found'));
    }

    const affectedModules = await Module.find({ maintainers: userId })
      .populate('projectId', 'name')
      .populate('maintainers', 'name');

    const impact = affectedModules.map((mod) => {
      const currentScore = mod.busFactorScore;
      const newScore = Math.max(0, currentScore - 1);
      let newRisk = 'low';
      if (newScore === 0) newRisk = 'orphaned';
      else if (newScore === 1) newRisk = 'critical';
      else if (newScore === 2) newRisk = 'medium';

      return {
        _id: mod._id,
        name: mod.name,
        project: mod.projectId?.name || 'Unknown',
        currentScore,
        newScore,
        currentRisk: mod.riskLevel,
        newRisk,
        remainingMaintainers: mod.maintainers
          .filter((m) => m._id.toString() !== userId)
          .map((m) => m.name),
      };
    });

    res.json({
      developer: dev,
      totalAffected: impact.length,
      orphanedCount: impact.filter((i) => i.newRisk === 'orphaned').length,
      criticalCount: impact.filter((i) => i.newRisk === 'critical').length,
      impact,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, simulateDeveloperExit };