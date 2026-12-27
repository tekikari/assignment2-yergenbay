'use strict';

const { HttpError } = require('../utils/httpError');

/**
 * FR8: one reusable validation middleware for POST, PUT and PATCH.
 * The rules themselves live in the model, so the route passes them in:
 *   validateBody(model.validate)        - every field is checked (POST, PUT)
 *   validateBody(model.validatePartial) - only the fields sent   (PATCH)
 *
 * It returns 400 with every problem found, and it runs before the controller,
 * so an invalid body is reported even when the id does not exist.
 */
function validateBody(rules) {
  return (req, res, next) => {
    const body = req.body;

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      next(new HttpError(400, 'Request body must be a JSON object'));
      return;
    }

    const errors = rules(body);
    if (errors.length > 0) {
      next(new HttpError(400, 'Validation failed', errors));
      return;
    }

    next();
  };
}

module.exports = { validateBody };
