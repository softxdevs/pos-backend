const hashPasswordPlugin = require('./hashPasswordPlugin');
const hideTimestampsPlugin = require('./hideTimestampsPlugin');
const populateFieldsPlugin = require('./populateFieldsPlugin');
const softDeleteWithIndexesPlugin = require('./softDeleteWithIndexesPlugin');

module.exports = {
  softDeleteWithIndexesPlugin,
  populateFieldsPlugin,
  hideTimestampsPlugin,
  hashPasswordPlugin,
};
