exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createExtension('pgcrypto', { ifNotExists: true });

  pgm.createType('task_status', ['todo', 'in_progress', 'done']);
  pgm.createType('task_priority', ['low', 'medium', 'high']);

  pgm.createTable('users', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()')
    },
    name: { type: 'varchar(120)', notNull: true },
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password: { type: 'text', notNull: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  pgm.createTable('projects', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()')
    },
    name: { type: 'varchar(200)', notNull: true },
    description: { type: 'text' },
    owner_id: {
      type: 'uuid',
      notNull: true,
      references: 'users(id)',
      onDelete: 'CASCADE'
    },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  pgm.createTable('tasks', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()')
    },
    title: { type: 'varchar(255)', notNull: true },
    description: { type: 'text' },
    status: { type: 'task_status', notNull: true, default: 'todo' },
    priority: { type: 'task_priority', notNull: true, default: 'medium' },
    project_id: {
      type: 'uuid',
      notNull: true,
      references: 'projects(id)',
      onDelete: 'CASCADE'
    },
    assignee_id: {
      type: 'uuid',
      references: 'users(id)',
      onDelete: 'SET NULL'
    },
    created_by: {
      type: 'uuid',
      references: 'users(id)',
      onDelete: 'SET NULL'
    },
    due_date: { type: 'date' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') }
  });

  pgm.createIndex('projects', 'owner_id');
  pgm.createIndex('tasks', 'project_id');
  pgm.createIndex('tasks', 'assignee_id');
  pgm.createIndex('tasks', 'created_by');
  pgm.createIndex('tasks', ['project_id', 'status']);
  pgm.createIndex('tasks', ['project_id', 'assignee_id']);
};

exports.down = (pgm) => {
  pgm.dropIndex('tasks', ['project_id', 'assignee_id']);
  pgm.dropIndex('tasks', ['project_id', 'status']);
  pgm.dropIndex('tasks', 'created_by');
  pgm.dropIndex('tasks', 'assignee_id');
  pgm.dropIndex('tasks', 'project_id');
  pgm.dropIndex('projects', 'owner_id');

  pgm.dropTable('tasks');
  pgm.dropTable('projects');
  pgm.dropTable('users');

  pgm.dropType('task_priority');
  pgm.dropType('task_status');
};