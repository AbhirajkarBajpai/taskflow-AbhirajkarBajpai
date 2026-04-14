const { request, app } = require('./setup');

describe('Project API', () => {
  let token;

  beforeAll(async () => {
    const email = `proj${Date.now()}@example.com`;

    await request(app).post('/auth/register').send({
      name: 'Proj User',
      email,
      password: 'password123'
    });

    const res = await request(app).post('/auth/login').send({
      email,
      password: 'password123'
    });

    token = res.body.token;
  });

  it('should create a project', async () => {
    const res = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Project'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe('Test Project');
  });

  it('should list projects with pagination meta', async () => {
    const res = await request(app)
      .get('/projects?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.meta).toBeDefined();
  });
});