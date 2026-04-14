const router = require('express').Router();
const { authRequired } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  uuidParamSchema,
  updateTaskSchema
} = require('../validators/task.validators');
const taskController = require('../controllers/task.controller');

router.use(authRequired);

router.patch('/:id', validate(uuidParamSchema, 'params'), validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', validate(uuidParamSchema, 'params'), taskController.deleteTask);

module.exports = router;