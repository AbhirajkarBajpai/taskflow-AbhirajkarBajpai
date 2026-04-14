const { request, app } = require('./setup');

describe('Task API', () => {
  let token;
  let projectId;
  let taskId;

  beforeAll(async () => {
    const email = `task${Date.now()}@example.com`;

    await request(app).post('/auth/register').send({
      name: 'Task User',
      email,
      password: 'password123'
    });

    const login = await request(app).post('/auth/login').send({
      email,
      password: 'password123'
    });

    token = login.body.token;

    const project = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Task Project' });

    projectId = project.body.data.id;
  });

  it('should create a task', async () => {
    const res = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Task',
        priority: 'high'
      });

    expect(res.statusCode).toBe(201);
    taskId = res.body.data.id;
  });

  it('should update a task', async () => {
    const res = await request(app)
      .patch(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'done'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('done');
  });

  it('should delete a task', async () => {
    const res = await request(app)
      .delete(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(204);
  });
});