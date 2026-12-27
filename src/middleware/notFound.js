'use strict';

const { HttpError } = require('../utils/httpError');

/**
 * FR9: no route matched this path, so hand a 404 to the error handler.
 * Registered after every route, but before the error handler.
 */
function notFound(req, res, next) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} was not found`));
}

module.exports = { notFound };
