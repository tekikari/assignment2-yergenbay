'use strict';

/**
 * Error that already knows the HTTP status it should produce.
 * The centralized error handler turns it into the standard error JSON;
 * anything that is not an HttpError becomes a generic 500.
 */
class HttpError extends Error {
  constructor(status, message, details, headers) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    if (Array.isArray(details) && details.length > 0) {
      this.details = details;
    }
    if (headers) {
      this.headers = headers;
    }
  }
}

module.exports = { HttpError };
