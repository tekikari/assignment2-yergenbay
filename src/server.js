'use strict';

const app = require('./app');
const config = require('./config');

const PORT = Number(process.env.PORT) || 3000;

// The process must survive a bad request or a programming mistake.
process.on('uncaughtException', (error) => {
  console.error('[server] uncaught exception:', error);
});
process.on('unhandledRejection', (reason) => {
  console.error('[server] unhandled rejection:', reason);
});

app.listen(PORT, () => {
  console.log(`${config.student.fullName} (${config.student.group}) - variant ${config.student.variant}`);
  console.log(`Server is listening on http://localhost:${PORT}`);
  console.log(`Resource: ${config.apiPath}`);
});
