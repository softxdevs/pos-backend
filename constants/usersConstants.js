const SYSTEM_ROLES = {
  admin: {value: 'admin'},
  employee: {value: 'employee'},
};

const SYSTEM_ROLES_VALUES = Object.values(SYSTEM_ROLES).map(
  (role) => role.value
);

const ACCESS_CONTROL_LIST = {
  create: 'CREATE',
  read: 'READ',
  update: 'UPDATE',
  delete: 'DELETE',
};

module.exports = {
  SYSTEM_ROLES,
  SYSTEM_ROLES_VALUES,
  ACCESS_CONTROL_LIST,
};
