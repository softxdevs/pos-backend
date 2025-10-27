const {GeneralErrorsFactories} = require('../../../factories');

/* eslint-disable local-rules/enforce-single-object-param */
function wrapServiceFn({fn}) {
  return (params) => {
    return async ({req}) => {
      if (!req) {
        throw GeneralErrorsFactories.badRequestErr({
          customMessage: 'Missing req in service call',
        });
      }
      const {extra = {}} = req;

      return await fn({...params, extra});
    };
  };
}

function withServiceWrapper({target}) {
  if (typeof target !== 'function') return target;

  // Only wrap static methods (ignore prototype methods)
  const staticKeys = Object.getOwnPropertyNames(target);

  for (const key of staticKeys) {
    if (
      typeof target[key] === 'function' &&
      key !== 'length' &&
      key !== 'name' &&
      key !== 'prototype'
    ) {
      target[key] = wrapServiceFn({fn: target[key]});
    }
  }

  return target;
}

module.exports = {withServiceWrapper};
