const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use(routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;