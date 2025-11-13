const {GeneralErrorsFactories} = require('../../../factories');

/* eslint-disable local-rules/enforce-single-object-param */
function wrapHelperFn({fn}) {
  return (params) => {
    return async ({req, requireSession = false}) => {
      if (!req) {
        throw GeneralErrorsFactories.badRequestErr({
          customMessage: 'Missing req in helper call',
        });
      }

      return await fn({...params, req, requireSession});
    };
  };
}

function withHelperWrapper({target}) {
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
      target[key] = wrapHelperFn({fn: target[key]});
    }
  }

  return target;
}

module.exports = {withHelperWrapper};
