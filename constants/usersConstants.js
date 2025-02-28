const SYSTEM_ENTITIES = {
  organization: {value: 'organization'},
  users: {value: 'users'},
};

const {users, organization} = Object.fromEntries(
  Object.entries(SYSTEM_ENTITIES).map(([key, obj]) => [key, obj.value])
);

const SYSTEM_ROLES = {
  admin: {value: 'admin'},
  employee: {value: 'employee'},
};

const ROLES_VALUES = Object.values(SYSTEM_ROLES).map((role) => role.value);

const {admin, employee} = SYSTEM_ROLES;

const aclConstants = {
  [users]: {
    create: [admin.value],
    read: [admin.value, employee.value],
    update: [admin.value, employee.value],
    remove: [admin.value],
  },
  [organization]: {
    create: [admin.value],
    read: [admin.value, employee.value],
    update: [admin.value],
    remove: [admin.value],
  },
};

module.exports = {
  SYSTEM_ENTITIES,
  SYSTEM_ROLES,
  aclConstants,
  ROLES_VALUES,
};
