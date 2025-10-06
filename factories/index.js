const ErrorsFactory = require('./errors');
const MongosFactory = require('./MongoFactoryWrapper');
const ResponsesFactory = require('./responses');

module.exports = {
  ...ErrorsFactory,
  ...ResponsesFactory,
  MongosFactory,
};
