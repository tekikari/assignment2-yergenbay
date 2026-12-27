'use strict';

const { HttpError } = require('../utils/httpError');

/** express.json() reports a body it could not parse as a SyntaxError with status 400. */
function isInvalidJsonError(error) {
  return error instanceof SyntaxError && error.status === 400 && 'body' in error;
}

/**
 * FR10 + FR11: the only place that formats an error response, registered last.
 * It has four arguments, which is how Express recognises an error handler.
 *
 * - HttpError  -> its own status, message, details and headers (validation, 404, 405)
 * - invalid JSON -> 400 "Invalid JSON in request body"
 * - anything else -> 500 "Internal server error" with the request id;
 *   the stack trace is only logged on the server, never sent to the client.
 *
 * express 5 forwards rejected promises from async controllers and middleware here,
 * so no try/catch is needed in the layers above.
 */
function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    if (error.headers) {
      res.set(error.headers);
    }

    const payload = { status: error.status, message: error.message };
    if (error.details) {
      payload.details = error.details;
    }

    res.status(error.status).json({ error: payload });
    return;
  }

  if (isInvalidJsonError(error)) {
    res.status(400).json({
      error: { status: 400, message: 'Invalid JSON in request body' },
    });
    return;
  }

  console.error(
    `[error] ${req.id} ${req.method} ${req.originalUrl} -> ${error.stack || error}`,
  );

  res.status(500).json({
    error: { status: 500, message: 'Internal server error', requestId: req.id },
  });
}

module.exports = { errorHandler };
