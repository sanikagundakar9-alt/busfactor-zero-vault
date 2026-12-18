const Project = require('../models/Project');

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a project
// @route   POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const { name, description, repoUrl } = req.body;
    if (!name) {
      res.status(400);
      return next(new Error('Project name is required'));
    }

    const project = await Project.create({
      name,
      description,
      repoUrl,
      createdBy: req.user._id,
    });

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404);
      return next(new Error('Project not found'));
    }
    await project.deleteOne();
    res.json({ message: 'Project removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProjects, createProject, deleteProject };