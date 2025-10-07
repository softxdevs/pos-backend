const {withFactoryWrapper} = require('./mongoWrapper');

const MongosFactory = require('../../../factories/MongoFactories');

// Only wrap functions that exist in the factory
const wrappedFactory = {};
for (const key of Object.keys(MongosFactory)) {
  const fn = MongosFactory[key];
  if (typeof fn === 'function') {
    // bind the factory as `this` and wrap with the wrapper
    wrappedFactory[key] = withFactoryWrapper({
      factoryFn: fn.bind(MongosFactory),
    });
  } else {
    wrappedFactory[key] = fn; // pass non-functions as-is
  }
}

module.exports = wrappedFactory;
