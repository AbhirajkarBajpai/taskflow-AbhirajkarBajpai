const { asyncHandler } = require('../utils/asyncHandler');
const taskService = require('../services/task.service');
const projectService = require('../services/project.service');

const listTasks = asyncHandler(async (req, res) => {
  const data = await taskService.listTasks(req.user.id, req.params.id, req.query);
  res.json({ data });
});

const createTask = asyncHandler(async (req, res) => {
  const data = await taskService.createTask(req.user.id, req.params.id, req.body);
  res.status(201).json({ data });
});

const updateTask = asyncHandler(async (req, res) => {
  const data = await taskService.updateTask(req.user.id, req.params.id, req.body);
  res.json({ data });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user.id, req.params.id);
  res.status(204).send();const { asyncHandler } = require('../utils/asyncHandler');
const taskService = require('../services/task.service');

const listTasks = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;

  const data = await taskService.listTasks(
    req.user.id,
    req.params.id,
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

const createTask = asyncHandler(async (req, res) => {
  const data = await taskService.createTask(
    req.user.id,
    req.params.id,
    req.body
  );

  res.status(201).json({ data });
});

const updateTask = asyncHandler(async (req, res) => {
  const data = await taskService.updateTask(
    req.user.id,
    req.params.id,
    req.body
  );

  res.json({ data });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user.id, req.params.id);
  res.status(204).send();
});

module.exports = {
  listTasks,
  createTask,
  updateTask,
  deleteTask
};
});

module.exports = { listTasks, createTask, updateTask, deleteTask };