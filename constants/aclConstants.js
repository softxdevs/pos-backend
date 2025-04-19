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
    view: [admin, employee],
    update: [admin, employee],
    remove: [admin],
    inviteUser: [admin],
  },
  [organization]: {
    create: [admin],
    view: [admin, employee],
    update: [admin],
    remove: [admin],
  },
};

const ACCESS_LEVELS = {
  create: 'CREATE',
  view: 'VIEW',
  update: 'UPDATE',
  remove: 'REMOVE',
  all: 'ALL',
  self: 'SELF',
};

module.exports = {
  ACL_ACTIONS,
  SYSTEM_ENTITIES,
  ACCESS_LEVELS,
};
