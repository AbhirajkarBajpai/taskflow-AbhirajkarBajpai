const { HttpError } = require('../utils/httpError');

function notFound(_req, _res, next) {
  next(new HttpError(404, 'not found'));
}

function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;

  const body = {
    error:
      err.message === 'validation failed'
        ? 'validation failed'
        : err.message || 'internal server error'
  };

  if (err.meta && Object.keys(err.meta).length > 0) {
    body.fields = err.meta.fields;
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json(body);
}

module.exports = { notFound, errorHandler };