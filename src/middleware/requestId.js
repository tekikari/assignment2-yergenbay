'use strict';

const { randomUUID } = require('crypto');

/**
 * FR7: give every request its own id.
 * Stored in req.id, so the logger and the error handler can use it,
 * and sent back to the client in the X-Request-Id response header.
 */
function requestId(req, res, next) {
  req.id = randomUUID();
  res.set('X-Request-Id', req.id);
  next();
}

module.exports = { requestId };
