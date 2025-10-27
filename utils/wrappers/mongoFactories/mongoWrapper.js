const {GeneralErrorsFactories} = require('../../../factories/errors');

/* eslint-disable local-rules/enforce-single-object-param */
function wrapFactoryFn({factoryFn}) {
  // First function handles the params
  return (params) => {
    // Second function receives {req}
    return async ({extra}) => {
      if (!extra) {
        throw GeneralErrorsFactories.badRequestErr({
          customMessage: 'Missing extra in factory call',
        });
      }

      const {options = {}, ...rest} = params;

      const {bypassExtraQueries, ...restOptions} = options;

      // Determine safe options
      const safeOptions = bypassExtraQueries
        ? restOptions
        : {
            ...restOptions,
            extraQueries: extra.queries || {},
          };

      // Call the actual factory function
      return await factoryFn({
        ...rest,
        options: safeOptions,
      });
    };
  };
}

function withFactoryWrapper({factoryFn}) {
  return wrapFactoryFn({factoryFn});
}

module.exports = {withFactoryWrapper};
