const { z } = require('zod');

const uuidParamSchema = z.object({
  id: z.string().uuid('id must be a valid uuid')
});

const projectUuidParamSchema = z.object({
  id: z.string().uuid('id must be a valid uuid')
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'title is required'),
  description: z.string().trim().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  assignee_id: z.string().uuid().optional().nullable(),
  due_date: z.string().date().optional().nullable()
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().optional().nullable(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  assignee_id: z.string().uuid().optional().nullable(),
  due_date: z.string().date().optional().nullable()
});

const listTasksQuerySchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  assignee: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20)
});

module.exports = {
  uuidParamSchema,
  projectUuidParamSchema,
  createTaskSchema,
  updateTaskSchema,
  listTasksQuerySchema
};