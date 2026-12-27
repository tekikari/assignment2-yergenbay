'use strict';

const config = require('../config');

const ENDPOINTS = [
  { method: 'GET', path: '/', description: 'API information' },
  {
    method: 'GET',
    path: config.apiPath,
    description: `List all records, optional filter ?${config.filterField}=<value>`,
  },
  { method: 'GET', path: `${config.apiPath}/:id`, description: 'Get one record' },
  { method: 'POST', path: config.apiPath, description: 'Create a record' },
  { method: 'PUT', path: `${config.apiPath}/:id`, description: 'Replace a record' },
  { method: 'PATCH', path: `${config.apiPath}/:id`, description: 'Update only the fields sent' },
  { method: 'DELETE', path: `${config.apiPath}/:id`, description: 'Delete a record' },
];

/** GET / - FR4: the same info object as in Assignment 1. */
function getInfo(req, res) {
  const { resource, apiPath, filterField, student } = config;

  res.json({
    data: {
      student: student.fullName,
      group: student.group,
      variant: student.variant,
      studentIdLastDigit: student.studentIdLastDigit,
      resource,
      apiPath,
      filterField,
      endpoints: ENDPOINTS,
    },
  });
}

module.exports = { getInfo };
