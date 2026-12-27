'use strict';

const express = require('express');
const controller = require('../controllers/contacts.controller');
const model = require('../models/contacts.model');
const { validateBody } = require('../middleware/validate');
const { methodNotAllowed } = require('../middleware/methodNotAllowed');

/**
 * Route layer: only connects a method and a path to middleware and a controller.
 * It contains no logic, no validation rules and no data access.
 *
 * This router is mounted at /api/contacts in app.js.
 */
const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validateBody(model.validate), controller.create)
  .all(methodNotAllowed('GET', 'POST'));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validateBody(model.validate), controller.replace)
  .patch(validateBody(model.validatePartial), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

module.exports = router;
