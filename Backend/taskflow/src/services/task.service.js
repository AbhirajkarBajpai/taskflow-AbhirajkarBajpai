const { pool } = require("../db/pool");
const { HttpError } = require("../utils/httpError");
const { canAccessProject } = require("./project.service");

async function resolveUserId(identifier) {
  if (!identifier) return null;

  const { rows } = await pool.query(
    `SELECT id FROM users WHERE id::text = $1 OR email = $1 LIMIT 1`,
    [identifier],
  );

  return rows[0]?.id || null;
}

async function listTasks(userId, projectId, filters) {
  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, "forbidden");

  const { status, assignee, page = 1, limit = 20 } = filters;
  const offset = (page - 1) * limit;
  const params = [projectId];
  let sql = `
    SELECT t.id, t.title, t.description, t.status, t.priority, t.project_id,
           t.assignee_id, t.created_by, t.due_date, t.created_at, t.updated_at
    FROM tasks t
    WHERE t.project_id = $1
  `;

  if (status) {
    params.push(status);
    sql += ` AND t.status = $${params.length}`;
  }

  if (assignee) {
    const assigneeId = await resolveUserId(assignee);
    if (!assigneeId) return [];
    params.push(assigneeId);
    sql += ` AND t.assignee_id = $${params.length}`;
  }

  params.push(limit, offset);
  sql += ` ORDER BY t.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

  const { rows } = await pool.query(sql, params);
  return rows;
}

async function createTask(userId, projectId, payload) {
  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, "forbidden");

  const assigneeId = await resolveUserId(payload.assignee_id);

  if (assigneeId) {
    const isMember = await canAccessProject(assigneeId, projectId);
    if (!isMember) {
      throw new HttpError(400, "validation failed", {
        fields: { assignee_id: "user not part of project" },
      });
    }
  }

  if (payload.assignee_id && !assigneeId) {
    throw new HttpError(400, "validation failed", {
      fields: { assignee_id: "assignee not found" },
    });
  }

  const { rows } = await pool.query(
    `INSERT INTO tasks
      (title, description, status, priority, project_id, assignee_id, created_by, due_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, title, description, status, priority, project_id,
               assignee_id, created_by, due_date, created_at, updated_at`,
    [
      payload.title,
      payload.description ?? null,
      payload.status,
      payload.priority,
      projectId,
      assigneeId,
      userId,
      payload.due_date ?? null,
    ],
  );

  return rows[0];
}

async function updateTask(userId, taskId, payload) {
  const { rows } = await pool.query(
    `SELECT t.id, t.project_id
     FROM tasks t
     JOIN projects p ON p.id = t.project_id
     WHERE t.id = $1`,
    [taskId],
  );

  const task = rows[0];
  if (!task) throw new HttpError(404, "not found");

  const allowed = await canAccessProject(userId, task.project_id);
  if (!allowed) throw new HttpError(403, "forbidden");

  const fields = await pool.query(
    `SELECT id, title, description, status, priority, assignee_id, due_date
     FROM tasks WHERE id = $1`,
    [taskId],
  );

  const current = fields.rows[0];
  const assigneeId = Object.prototype.hasOwnProperty.call(
    payload,
    "assignee_id",
  )
    ? await resolveUserId(payload.assignee_id)
    : current.assignee_id;

  if (payload.assignee_id && !assigneeId) {
    throw new HttpError(400, "validation failed", {
      fields: { assignee_id: "assignee not found" },
    });
  }

  const next = {
    title: payload.title ?? current.title,
    description: Object.prototype.hasOwnProperty.call(payload, "description")
      ? payload.description
      : current.description,
    status: payload.status ?? current.status,
    priority: payload.priority ?? current.priority,
    assigneeId,
    dueDate: Object.prototype.hasOwnProperty.call(payload, "due_date")
      ? payload.due_date
      : current.due_date,
  };

  const updated = await pool.query(
    `UPDATE tasks
     SET title = $1,
         description = $2,
         status = $3,
         priority = $4,
         assignee_id = $5,
         due_date = $6,
         updated_at = now()
     WHERE id = $7
     RETURNING id, title, description, status, priority, project_id,
               assignee_id, created_by, due_date, created_at, updated_at`,
    [
      next.title,
      next.description,
      next.status,
      next.priority,
      next.assigneeId,
      next.dueDate,
      taskId,
    ],
  );

  return updated.rows[0];
}

async function deleteTask(userId, taskId) {
  const { rows } = await pool.query(
    `SELECT t.id, t.project_id, t.created_by, p.owner_id
     FROM tasks t
     JOIN projects p ON p.id = t.project_id
     WHERE t.id = $1`,
    [taskId],
  );

  const task = rows[0];
  if (!task) throw new HttpError(404, "not found");

  const allowedToSee = await canAccessProject(userId, task.project_id);
  if (!allowedToSee) throw new HttpError(403, "forbidden");

  const allowedToDelete =
    task.owner_id === userId || task.created_by === userId;
  if (!allowedToDelete) throw new HttpError(403, "forbidden");

  await pool.query("DELETE FROM tasks WHERE id = $1", [taskId]);
  return { deleted: true };
}

async function getProjectDetailsWithTasks(userId, projectId) {
  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, "forbidden");

  const projectRes = await pool.query(
    `SELECT p.id, p.name, p.description, p.owner_id, p.created_at, p.updated_at,
            u.name AS owner_name, u.email AS owner_email
     FROM projects p
     JOIN users u ON u.id = p.owner_id
     WHERE p.id = $1`,
    [projectId],
  );

  const project = projectRes.rows[0];
  if (!project) throw new HttpError(404, "not found");

  const tasks = await pool.query(
    `SELECT t.id, t.title, t.description, t.status, t.priority, t.project_id,
            t.assignee_id, t.created_by, t.due_date, t.created_at, t.updated_at
     FROM tasks t
     WHERE t.project_id = $1
     ORDER BY t.created_at DESC`,
    [projectId],
  );

  return { project, tasks: tasks.rows };
}

module.exports = {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  getProjectDetailsWithTasks,
};
