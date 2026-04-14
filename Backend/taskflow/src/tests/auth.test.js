const { request, app } = require('./setup');

describe('Auth API', () => {
  const user = {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'password123'
  };

  it('should register a user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send(user);

    expect(res.statusCode).toBe(201);
    expect(res.body.data.email).toBe(user.email);
  });

  it('should login user and return token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: user.email,
        password: user.password
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});