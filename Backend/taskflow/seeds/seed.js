const bcrypt = require('bcrypt');
const { pool } = require('../src/db/pool');

async function main() {
  const userId = '11111111-1111-1111-1111-111111111111';
  const projectId = '22222222-2222-2222-2222-222222222222';
  const task1Id = '33333333-3333-3333-3333-333333333333';
  const task2Id = '44444444-4444-4444-4444-444444444444';
  const task3Id = '55555555-5555-5555-5555-555555555555';

  const passwordHash = await bcrypt.hash('password123', 12);

  await pool.query('BEGIN');

  await pool.query(
    `INSERT INTO users (id, name, email, password, created_at, updated_at)
     VALUES ($1, $2, $3, $4, now(), now())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       email = EXCLUDED.email,
       password = EXCLUDED.password,
       updated_at = now()`,
    [userId, 'Test User', 'test@example.com', passwordHash]
  );

  await pool.query(
    `INSERT INTO projects (id, name, description, owner_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, now(), now())
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       description = EXCLUDED.description,
       owner_id = EXCLUDED.owner_id,
       updated_at = now()`,
    [projectId, 'Demo Project', 'Seeded project for testing', userId]
  );

  await pool.query(
    `INSERT INTO tasks
      (id, title, description, status, priority, project_id, assignee_id, created_by, due_date, created_at, updated_at)
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, now(), now())
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       status = EXCLUDED.status,
       priority = EXCLUDED.priority,
       assignee_id = EXCLUDED.assignee_id,
       created_by = EXCLUDED.created_by,
       due_date = EXCLUDED.due_date,
       updated_at = now()`,
    [task1Id, 'Todo task', 'First seeded task', 'todo', 'low', projectId, userId, userId, null]
  );

  await pool.query(
    `INSERT INTO tasks
      (id, title, description, status, priority, project_id, assignee_id, created_by, due_date, created_at, updated_at)
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, now(), now())
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       status = EXCLUDED.status,
       priority = EXCLUDED.priority,
       assignee_id = EXCLUDED.assignee_id,
       created_by = EXCLUDED.created_by,
       due_date = EXCLUDED.due_date,
       updated_at = now()`,
    [task2Id, 'In progress task', 'Second seeded task', 'in_progress', 'medium', projectId, userId, userId, null]
  );

  await pool.query(
    `INSERT INTO tasks
      (id, title, description, status, priority, project_id, assignee_id, created_by, due_date, created_at, updated_at)
     VALUES
      ($1, $2, $3, $4, $5, $6, $7, $8, $9, now(), now())
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       status = EXCLUDED.status,
       priority = EXCLUDED.priority,
       assignee_id = EXCLUDED.assignee_id,
       created_by = EXCLUDED.created_by,
       due_date = EXCLUDED.due_date,
       updated_at = now()`,
    [task3Id, 'Done task', 'Third seeded task', 'done', 'high', projectId, userId, userId, null]
  );

  await pool.query('COMMIT');
  await pool.end();

  console.log('Seed completed');
}

main().catch(async (err) => {
  console.error(err);
  await pool.query('ROLLBACK').catch(() => {});
  await pool.end();
  process.exit(1);
});