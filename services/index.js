const UsersServices = require(`./usersServices`);
const GeneralServices = require(`./generalServices`);
const EntitiesServices = require(`./entitiesServices`);
const PermissionsServices = require(`./permissionsServices`);

const {withServiceWrapper} = require('../utils/serviceWrapper');

module.exports = {
  UsersServices: withServiceWrapper({target: UsersServices}),
  GeneralServices: withServiceWrapper({target: GeneralServices}),
  EntitiesServices: withServiceWrapper({target: EntitiesServices}),
  PermissionsServices: withServiceWrapper({target: PermissionsServices}),
};
