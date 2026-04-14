const { asyncHandler } = require('../utils/asyncHandler');
const projectService = require('../services/project.service');

const listProjects = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const data = await projectService.listProjects(
    req.user.id,
    req.query
  );

  res.json({
    data,
    meta: {
      page: Number(page),
      limit: Number(limit),
      count: data.length
    }
  });
});

const createProject = asyncHandler(async (req, res) => {
  const data = await projectService.createProject(
    req.user.id,
    req.body
  );

  res.status(201).json({ data });
});

const getProject = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectDetailsWithTasks(
    req.user.id,
    req.params.id
  );

  res.json(data);
});

const updateProject = asyncHandler(async (req, res) => {
  const data = await projectService.updateProject(
    req.user.id,
    req.params.id,
    req.body
  );

  res.json({ data });
});

const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.user.id, req.params.id);
  res.status(204).send();
});

const getStats = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectStats(
    req.user.id,
    req.params.id
  );

  res.json({ data });
});

module.exports = {
  listProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  getStats
};