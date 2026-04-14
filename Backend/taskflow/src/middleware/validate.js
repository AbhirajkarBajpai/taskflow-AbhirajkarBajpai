const { HttpError } = require('../utils/httpError');

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);

    if (!parsed.success) {
      const fields = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || source;
        fields[key] = issue.message;
      }
      return next(new HttpError(400, 'validation failed', { fields }));
    }

    req[source] = parsed.data;
    next();
  };
}

module.exports = { validate };