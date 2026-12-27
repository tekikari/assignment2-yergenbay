'use strict';

/**
 * FR6: log every request in the Assignment 1 format plus the first 8
 * characters of the request id:
 *   [2027-02-03T10:15:30.000Z] a1b2c3d4 POST /api/contacts 201 - 12ms
 *
 * The line is written on 'finish', when the response has really been sent,
 * so the status code and the duration are final.
 */
function logger(req, res, next) {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const shortId = String(req.id).slice(0, 8);
    console.log(
      `[${new Date().toISOString()}] ${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} - ${Math.round(durationMs)}ms`,
    );
  });

  next();
}

module.exports = { logger };
