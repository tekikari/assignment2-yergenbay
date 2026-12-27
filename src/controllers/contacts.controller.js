'use strict';

const config = require('../config');
const model = require('../models/contacts.model');
const { HttpError } = require('../utils/httpError');

/**
 * Controller layer: read req, call the model, choose the status code and send the JSON.
 * It never reads or writes files itself - that is the model's job.
 *
 * Controllers are async functions without try/catch: express 5 forwards a rejected
 * promise to the centralized error handler.
 */

/** GET /api/contacts - list, with an optional ?group=<value> filter. */
async function list(req, res) {
  const raw = req.query[config.filterField];
  const filterValue = typeof raw === 'string' ? raw : null;

  const data = await model.listAll(filterValue);
  res.json({ count: data.length, data });
}

/** GET /api/contacts/:id */
async function getOne(req, res) {
  const record = await model.findById(req.params.id);
  if (!record) {
    throw notFound(req.params.id);
  }
  res.json({ data: record });
}

/** POST /api/contacts */
async function create(req, res) {
  const record = await model.create(req.body);
  res
    .status(201)
    .set('Location', `${config.apiPath}/${record.id}`)
    .json({ data: record });
}

/** PUT /api/contacts/:id - full replacement, the validation middleware already checked the body. */
async function replace(req, res) {
  const record = await model.replace(req.params.id, req.body);
  if (!record) {
    throw notFound(req.params.id);
  }
  res.json({ data: record });
}

/** PATCH /api/contacts/:id - only the fields sent are changed. */
async function update(req, res) {
  const record = await model.update(req.params.id, req.body);
  if (!record) {
    throw notFound(req.params.id);
  }
  res.json({ data: record });
}

/** DELETE /api/contacts/:id */
async function remove(req, res) {
  const deleted = await model.remove(req.params.id);
  if (!deleted) {
    throw notFound(req.params.id);
  }
  res.status(204).end();
}

function notFound(id) {
  return new HttpError(404, `${config.resource} record with id ${id} was not found`);
}

module.exports = { list, getOne, create, replace, update, remove };
