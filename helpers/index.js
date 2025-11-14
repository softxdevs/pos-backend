const UsersControllerHelpers = require('./usersControllerHelpers');
const helpersWrapperApplier = require('../utils/wrappers/helpers/helpersWrapperApplier');

module.exports = helpersWrapperApplier({
  helpersObj: {
    UsersControllerHelpers,
  },
});
