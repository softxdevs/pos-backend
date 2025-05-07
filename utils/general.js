const config = require('config');

module.exports.isEnvProd =
  config.get('env') === config.get('envVariables.prod');

module.exports.isEnvDev = config.get('env') === config.get('envVariables.dev');

module.exports.corsOrigins = this.isEnvProd
  ? config.get('allowedOrigins').split(',')
  : true;

module.exports.createOptions = ({extraQuery = null, otherOptions = {}}) => {
  return {
    ...otherOptions,
    extraQuery,
  };
};
