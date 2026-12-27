'use strict';

/**
 * Every variant-specific value lives here (variant 8: Contacts).
 * The layers below read it instead of hard-coding the resource or the paths.
 */
const config = {
  resource: 'contacts',
  apiPath: '/api/contacts',
  filterField: 'group',
  student: {
    fullName: 'Yergenbay Dias',
    group: 'SE-2532',
    studentIdLastDigit: 8,
    variant: 8,
  },
};

module.exports = config;
