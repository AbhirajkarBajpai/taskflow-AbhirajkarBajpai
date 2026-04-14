const { pool } = require('../db/pool');
const { HttpError } = require('../utils/httpError');

async function canAccessProject(userId, projectId) {
  const { rows } = await pool.query(
    `SELECT p.id
     FROM projects p
     LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.id = $1
       AND (
         p.owner_id = $2
         OR t.assignee_id = $2
         OR t.created_by = $2
       )
     LIMIT 1`,
    [projectId, userId]
  );

  return Boolean(rows[0]);
}

async function isProjectOwner(userId, projectId) {
  const { rows } = await pool.query(
    `SELECT id
     FROM projects
     WHERE id = $1 AND owner_id = $2
     LIMIT 1`,
    [projectId, userId]
  );

  return Boolean(rows[0]);
}

async function getProjectOrFail(userId, projectId) {
  const { rows } = await pool.query(
    `SELECT p.id, p.name, p.description, p.owner_id, p.created_at, p.updated_at,
            u.name AS owner_name, u.email AS owner_email
     FROM projects p
     JOIN users u ON u.id = p.owner_id
     WHERE p.id = $1`,
    [projectId]
  );

  const project = rows[0];
  if (!project) throw new HttpError(404, 'not found');

  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, 'forbidden');

  return project;
}

async function listProjects(userId, { page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;

  const { rows } = await pool.query(
    `SELECT DISTINCT p.id, p.name, p.description, p.owner_id, p.created_at, p.updated_at
     FROM projects p
     LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.owner_id = $1
        OR t.assignee_id = $1
        OR t.created_by = $1
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return rows;
}

async function createProject(userId, { name, description = null }) {
  const { rows } = await pool.query(
    `INSERT INTO projects (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING id, name, description, owner_id, created_at, updated_at`,
    [name, description, userId]
  );

  return rows[0];
}

async function updateProject(userId, projectId, payload) {
  const project = await getProjectOrFail(userId, projectId);

  if (project.owner_id !== userId) {
    throw new HttpError(403, 'forbidden');
  }

  const nextName = payload.name ?? project.name;
  const nextDescription =
    Object.prototype.hasOwnProperty.call(payload, 'description')
      ? payload.description
      : project.description;

  const { rows } = await pool.query(
    `UPDATE projects
     SET name = $1,
         description = $2,
         updated_at = now()
     WHERE id = $3 AND owner_id = $4
     RETURNING id, name, description, owner_id, created_at, updated_at`,
    [nextName, nextDescription, projectId, userId]
  );

  return rows[0];
}

async function deleteProject(userId, projectId) {
  const project = await pool.query('SELECT id, owner_id FROM projects WHERE id = $1', [projectId]);

  if (!project.rows[0]) throw new HttpError(404, 'not found');
  if (project.rows[0].owner_id !== userId) throw new HttpError(403, 'forbidden');

  await pool.query('DELETE FROM projects WHERE id = $1 AND owner_id = $2', [
    projectId,
    userId
  ]);

  return { deleted: true };
}

async function getProjectTasks(userId, projectId, { status, assignee, page = 1, limit = 20 }) {
  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, 'forbidden');

  const offset = (page - 1) * limit;

  let assigneeId = null;
  if (assignee) {
    const { rows } = await pool.query(
      `SELECT id FROM users WHERE id::text = $1 OR email = $1 LIMIT 1`,
      [assignee]
    );
    if (rows[0]) assigneeId = rows[0].id;
    else return [];
  }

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

  if (assigneeId) {
    params.push(assigneeId);
    sql += ` AND t.assignee_id = $${params.length}`;
  }

  params.push(limit, offset);
  sql += ` ORDER BY t.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

  const { rows } = await pool.query(sql, params);
  return rows;
}

async function getProjectStats(userId, projectId) {
  const allowed = await canAccessProject(userId, projectId);
  if (!allowed) throw new HttpError(403, 'forbidden');

  const statusStats = await pool.query(`
    SELECT status, COUNT(*) as count
    FROM tasks
    WHERE project_id = $1
    GROUP BY status
  `, [projectId]);

  const assigneeStats = await pool.query(`
    SELECT assignee_id, COUNT(*) as count
    FROM tasks
    WHERE project_id = $1
    GROUP BY assignee_id
  `, [projectId]);

  return {
    by_status: statusStats.rows,
    by_assignee: assigneeStats.rows
  };
}

module.exports = {
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectOrFail,
  canAccessProject,
  isProjectOwner,
  getProjectTasks,
  getProjectStats
};