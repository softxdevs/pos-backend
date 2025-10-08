const {withServiceWrapper} = require('./servicesWrapper');

function servicesWrapperApplier({servicesObj}) {
  const wrapped = {};

  for (const [name, serviceModule] of Object.entries(servicesObj)) {
    wrapped[name] = withServiceWrapper({target: serviceModule});
  }

  return wrapped;
}

module.exports = servicesWrapperApplier;
