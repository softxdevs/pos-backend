const config = require('config');
const logger = require('../middleware/loggerMiddleware');
const generalConstant = require('../constants/generalConstant');

module.exports.isEnvProd =
  config.get('env') === config.get('envVariables.prod');

module.exports.isEnvDev = config.get('env') === config.get('envVariables.dev');

module.exports.checkCorsOrigin = (origin, callback) => {
  if (this.isEnvProd) {
    if (generalConstant.cors.whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(logger.error(generalConstant.cors.errorMessage));
    }
  } else callback(null, true);
};
