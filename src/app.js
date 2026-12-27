'use strict';

const express = require('express');
const config = require('./config');
const contactsRouter = require('./routes/contacts.routes');
const { getInfo } = require('./controllers/info.controller');
const { requestId } = require('./middleware/requestId');
const { logger } = require('./middleware/logger');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const { methodNotAllowed } = require('./middleware/methodNotAllowed');

/**
 * FR1: app.js creates and configures the app and exports it.
 * server.js only imports it and listens, so the app can be tested without a port.
 */
const app = express();

// Order matters: middleware runs in the order it is registered.
// 1. request id - must run first, the logger and the error handler use req.id
app.use(requestId);
// 2. logger - logs every request, including the ones that end in 404 or 405
app.use(logger);
// 3. body parsing (FR2) - express.json() parses JSON bodies instead of reading the stream by hand
app.use(express.json());

// 4. routes
app
  .route('/')
  .get(getInfo)
  .all(methodNotAllowed('GET'));

app.use(config.apiPath, contactsRouter);

// 5. unknown paths
app.use(notFound);

// 6. the error handler always goes last
app.use(errorHandler);

module.exports = app;
