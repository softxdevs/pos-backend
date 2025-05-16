const softDeleteWithIndexesPlugin = require('./softDeleteWithIndexesPlugin');
const populateFieldsPlugin = require('./populateFieldsPlugin');
const hideTimestampsPlugin = require('./hideTimestampsPlugin');
const lowercaseFieldsPlugin = require('./lowercaseFieldsPlugin');
const hashPasswordPlugin = require('./hashPasswordPlugin');

module.exports = {
  softDeleteWithIndexesPlugin,
  populateFieldsPlugin,
  hideTimestampsPlugin,
  lowercaseFieldsPlugin,
  hashPasswordPlugin,
};
