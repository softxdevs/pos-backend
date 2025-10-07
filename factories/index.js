const ErrorsFactory = require('./errors');
const ResponsesFactory = require('./responses');
const MongosFactory = require('../utils/wrappers/mongoFactories/mongoWrapperApplier');

module.exports = {
  ...ErrorsFactory,
  ...ResponsesFactory,
  MongosFactory,
};
