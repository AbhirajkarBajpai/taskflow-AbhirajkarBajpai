const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  uuidParamSchema,
  createProjectSchema,
  updateProjectSchema,
  listProjectsQuerySchema
} = require('../validators/project.validators');
const projectController = require('../controllers/project.controller');
const taskController = require('../controllers/task.controller');

router.use(authRequired);

router.get('/', validate(listProjectsQuerySchema, 'query'), projectController.listProjects);
router.post('/', validate(createProjectSchema), projectController.createProject);
router.get('/:id', validate(uuidParamSchema, 'params'), projectController.getProject);
router.patch('/:id', validate(uuidParamSchema, 'params'), validate(updateProjectSchema), projectController.updateProject);
router.delete('/:id', validate(uuidParamSchema, 'params'), projectController.deleteProject);
router.get('/:id/stats', projectController.getStats);

router.get('/:id/tasks', validate(uuidParamSchema, 'params'), taskController.listTasks);
router.post('/:id/tasks', validate(uuidParamSchema, 'params'), validate(require('../validators/task.validators').createTaskSchema), taskController.createTask);

module.exports = router;