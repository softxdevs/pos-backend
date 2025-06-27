const config = require('config');
const mongoose = require('mongoose');

module.exports.isEnvProd =
  config.get('env') === config.get('envVariables.prod');

module.exports.isEnvDev = config.get('env') === config.get('envVariables.dev');

module.exports.corsOrigins = this.isEnvProd
  ? config.get('allowedOrigins').split(',')
  : true;

module.exports.createOptions = ({
  extraQueries = null,
  originalOptions = {},
}) => {
  return {
    ...originalOptions,
    extraQueries,
  };
};

const isValidObjectId = (id) => {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
};

module.exports.convertMongoIdsInQuery = (query = {}) => {
  const newQuery = {};

  for (const key in query) {
    const value = query[key];

    if (Array.isArray(value?.$in)) {
      newQuery[key] = {
        $in: value.$in.map((v) =>
          isValidObjectId(v)
            ? mongoose.Types.ObjectId.createFromHexString(v)
            : v
        ),
      };
    } else if (isValidObjectId(value)) {
      newQuery[key] = mongoose.Types.ObjectId.createFromHexString(value);
    } else {
      newQuery[key] = value;
    }
  }

  return newQuery;
};
