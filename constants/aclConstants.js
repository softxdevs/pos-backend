const {SYSTEM_ROLES} = require('./usersConstants');

const SYSTEM_ENTITIES = {
  organization: {value: 'organization'},
  users: {value: 'users'},
};

const extractValues = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([key, obj]) => [key, obj.value]));

const {users, organization} = extractValues(SYSTEM_ENTITIES);
const {admin, employee} = extractValues(SYSTEM_ROLES);

const ACL_ACTIONS = {
  [users]: {
    create: [admin],
    read: [admin, employee],
    update: [admin, employee],
    remove: [admin],
  },
  [organization]: {
    create: [admin],
    read: [admin, employee],
    update: [admin],
    remove: [admin],
  },
};

const ACCESS_LEVELS = {
  create: 'CREATE',
  read: 'READ',
  update: 'UPDATE',
  delete: 'DELETE',
};

module.exports = {
  ACL_ACTIONS,
  SYSTEM_ENTITIES,
  ACCESS_LEVELS,
};
