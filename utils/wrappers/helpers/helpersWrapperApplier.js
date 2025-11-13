const {withHelperWrapper} = require('./helpersWrapper');

function helpersWrapperApplier({helpersObj}) {
  const wrapped = {};

  for (const [name, helperModule] of Object.entries(helpersObj)) {
    wrapped[name] = withHelperWrapper({target: helperModule});
  }

  return wrapped;
}

module.exports = helpersWrapperApplier;
