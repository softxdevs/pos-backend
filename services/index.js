const UsersServices = require(`./usersServices`);
const GeneralServices = require(`./generalServices`);
const EntitiesServices = require(`./entitiesServices`);
const PermissionsServices = require(`./permissionsServices`);
const servicesWrapperApplier = require('../utils/wrappers/services/servicesWrapperApplier');

module.exports = servicesWrapperApplier({
  servicesObj: {
    UsersServices,
    GeneralServices,
    EntitiesServices,
    PermissionsServices,
  },
});
