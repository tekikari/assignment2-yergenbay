'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const config = require('../config');

/**
 * Model layer: data access with fs/promises plus the rules of the contacts resource.
 * It never touches req or res - it only receives plain values and returns plain values.
 */

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, `${config.resource}.json`);

const GROUPS = ['family', 'friends', 'work'];
const FIELDS = ['name', 'email', 'phone', 'group'];

// ------------------------------- data access -------------------------------

/** Read every record; a missing file is created empty, a broken file counts as empty. */
async function readAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    if (error instanceof SyntaxError) {
      return [];
    }
    throw error;
  }
}

/** Overwrite the data file with the given records. */
async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

// --------------------------------- rules ----------------------------------

function checkName(body, errors) {
  if (!('name' in body)) {
    errors.push('name is required');
    return;
  }
  if (typeof body.name !== 'string') {
    errors.push('name must be a string');
    return;
  }
  if (body.name.trim() === '') {
    errors.push('name must not be empty');
  }
}

function checkEmail(body, errors) {
  if (!('email' in body)) {
    errors.push('email is required');
    return;
  }
  if (typeof body.email !== 'string') {
    errors.push('email must be a string');
    return;
  }
  if (!body.email.includes('@')) {
    errors.push('email must contain "@"');
  }
}

function checkPhone(body, errors) {
  if (!('phone' in body)) {
    return; // optional field
  }
  if (typeof body.phone !== 'string') {
    errors.push('phone must be a string');
  }
}

function checkGroup(body, errors) {
  if (!('group' in body)) {
    errors.push('group is required');
    return;
  }
  if (typeof body.group !== 'string') {
    errors.push('group must be a string');
    return;
  }
  if (!GROUPS.includes(body.group)) {
    errors.push(`group must be one of: ${GROUPS.join(', ')}`);
  }
}

const CHECKS = {
  name: checkName,
  email: checkEmail,
  phone: checkPhone,
  group: checkGroup,
};

/** Run the rules for every field and list every problem (used by POST and PUT). */
function validate(body) {
  return collectErrors(body, FIELDS);
}

/** Run the rules only for the fields that were sent (used by PATCH). */
function validatePartial(body) {
  return collectErrors(
    body,
    FIELDS.filter((field) => field in body),
  );
}

function collectErrors(body, fields) {
  const errors = [];
  for (const field of fields) {
    CHECKS[field](body, errors);
  }
  return errors;
}

/** Keep only the fields of this resource: unknown and server-managed fields are dropped. */
function pickFields(body) {
  const picked = {};
  for (const field of FIELDS) {
    if (field in body) {
      picked[field] = body[field];
    }
  }
  return picked;
}

// ------------------------------- operations -------------------------------

/** All records, or only the ones whose <filterField> matches exactly (case-insensitive). */
async function listAll(filterValue) {
  const records = await readAll();
  if (filterValue === null || filterValue === undefined) {
    return records;
  }
  return records.filter((record) => matchesFilter(record, filterValue));
}

function matchesFilter(record, value) {
  const fieldValue = record[config.filterField];
  return typeof fieldValue === 'string' && fieldValue.toLowerCase() === value.toLowerCase();
}

/** One record by id, or null when it does not exist. */
async function findById(id) {
  const records = await readAll();
  return records.find((record) => record.id === id) || null;
}

/** Create a record; the server sets id, createdAt and updatedAt. */
async function create(body) {
  const records = await readAll();
  const now = new Date().toISOString();
  const record = {
    id: randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };

  records.push(record);
  await writeAll(records);
  return record;
}

/** Replace a record (PUT): only id and createdAt are kept. Returns null when not found. */
async function replace(id, body) {
  const records = await readAll();
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    return null;
  }

  const existing = records[index];
  const updated = {
    id: existing.id,
    ...pickFields(body),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updated;
  await writeAll(records);
  return updated;
}

/** Update only the fields sent (PATCH) and refresh updatedAt. Returns null when not found. */
async function update(id, body) {
  const records = await readAll();
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    return null;
  }

  const existing = records[index];
  const updated = {
    ...existing,
    ...pickFields(body),
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  records[index] = updated;
  await writeAll(records);
  return updated;
}

/** Delete a record. Returns true when something was deleted. */
async function remove(id) {
  const records = await readAll();
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    return false;
  }

  records.splice(index, 1);
  await writeAll(records);
  return true;
}

module.exports = {
  FIELDS,
  GROUPS,
  validate,
  validatePartial,
  pickFields,
  readAll,
  writeAll,
  listAll,
  findById,
  create,
  replace,
  update,
  remove,
};
