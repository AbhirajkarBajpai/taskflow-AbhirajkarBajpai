class HttpError extends Error {
  constructor(statusCode, message, meta = {}) {
    super(message);
    this.statusCode = statusCode;
    this.meta = meta;
  }
}

module.exports = { HttpError };