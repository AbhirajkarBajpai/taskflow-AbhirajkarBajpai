const app = require('./app');
const { env } = require('./config/env');
const { pool } = require('./db/pool');

const server = app.listen(env.PORT, () => {
  console.log(`TaskFlow API running on port ${env.PORT}`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}, shutting down...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));