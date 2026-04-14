const { pool } = require('../db/pool');
const { HttpError } = require('../utils/httpError');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAccessToken } = require('../utils/jwt');

async function register({ name, email, password }) {
  const normalizedEmail = email.toLowerCase();
  const hashed = await hashPassword(password);

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, normalizedEmail, hashed]
    );

    const user = rows[0];
    const token = signAccessToken({ user_id: user.id, email: user.email });

    return { user, token };
  } catch (err) {
    if (err.code === '23505') {
      throw new HttpError(400, 'validation failed', {
        fields: { email: 'already exists' }
      });
    }
    throw err;
  }
}

async function login({ email, password }) {
  const normalizedEmail = email.toLowerCase();

  const { rows } = await pool.query(
    `SELECT id, name, email, password
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = rows[0];
  if (!user) throw new HttpError(401, 'invalid credentials');

  const ok = await comparePassword(password, user.password);
  if (!ok) throw new HttpError(401, 'invalid credentials');

  const token = signAccessToken({ user_id: user.id, email: user.email });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

module.exports = { register, login };