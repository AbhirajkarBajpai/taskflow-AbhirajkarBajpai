const { pool } = require('../db/pool');
const { HttpError } = require('../utils/httpError');
const { verifyAccessToken } = require('../utils/jwt');

async function authRequired(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const [type, token] = header.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new HttpError(401, 'unauthenticated');
    }

    const decoded = verifyAccessToken(token);

    const { rows } = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [decoded.user_id]
    );

    if (!rows[0]) {
      throw new HttpError(401, 'unauthenticated');
    }

    req.user = rows[0];
    next();
  } catch (err) {
    next(err instanceof HttpError ? err : new HttpError(401, 'unauthenticated'));
  }
}

module.exports = { authRequired };