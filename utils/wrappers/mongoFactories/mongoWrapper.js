const {GeneralErrorsFactory} = require('../../../factories/errors');

/* eslint-disable local-rules/enforce-single-object-param */
function wrapFactoryFn({factoryFn}) {
  // First function handles the params
  return (params) => {
    // Second function receives {req}
    return async ({extra}) => {
      if (!extra) {
        throw GeneralErrorsFactory.badRequestErr({
          customMessage: 'Missing extra in factory call',
        });
      }

      const {options = {}, ...rest} = params;

      let safeOptions = {...options};

      // Handle bypassExtraQueries positively first
      if (safeOptions.bypassExtraQueries) {
        delete safeOptions.bypassExtraQueries;
      } else {
        const safeExtraQueries = extra.queries || {};
        safeOptions.extraQueries = safeExtraQueries;
      }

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
