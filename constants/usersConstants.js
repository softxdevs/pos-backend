const SYSTEM_ROLES = {
  admin: {value: 'admin'},
  employee: {value: 'employee'},
};

const SYSTEM_ROLES_VALUES = Object.values(SYSTEM_ROLES).map(
  (role) => role.value
);

module.exports = {
  SYSTEM_ROLES,
  SYSTEM_ROLES_VALUES,
};
