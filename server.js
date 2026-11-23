const dotenv = require('dotenv');
const { loadSecrets } = require('./utils/secretsManager');

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: './config.env' });
}
let server;

async function start() {
  await loadSecrets();
  const app = require('./app');
  const port = process.env.PORT || 3000;
  server = app.listen(port, () => console.log(`API Gateway running on port ${port}`));
}

process.on('unhandledRejection', (err) => {
  console.error(err.name, err.message);
  if (server) server.close(() => process.exit(1));
  else process.exit(1);
});

start().catch(() => {
  console.error('API Gateway startup failed');
  process.exit(1);
});
