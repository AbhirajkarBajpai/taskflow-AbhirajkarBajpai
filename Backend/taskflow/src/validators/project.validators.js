const { z } = require('zod');

const uuidParamSchema = z.object({
  id: z.string().uuid('id must be a valid uuid')
});

const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'name is required'),
  description: z.string().trim().optional().nullable()
});

const updateProjectSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().optional().nullable()
});

const listProjectsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20)
});

module.exports = {
  uuidParamSchema,
  createProjectSchema,
  updateProjectSchema,
  listProjectsQuerySchema
};