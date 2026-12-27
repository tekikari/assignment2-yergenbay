'use strict';

const { HttpError } = require('../utils/httpError');

/**
 * FR5: answer 405 for a known path whose method is not supported.
 *
 * A route file registers the supported methods with router.route(path).get(...).post(...)
 * and ends the chain with .all(methodNotAllowed('GET', 'POST')). Express runs .all()
 * only when no earlier handler of the route answered the request, so it catches exactly
 * the unsupported methods. The Allow header lists the methods that path supports.
 */
function methodNotAllowed(...methods) {
  const allow = methods.join(', ');

  return (req, res, next) => {
    next(new HttpError(405, 'Method not allowed', undefined, { Allow: allow }));
  };
}

module.exports = { methodNotAllowed };
