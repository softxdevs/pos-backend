const ACCESS_LEVELS = {
  create: 'CREATE',
  read: 'READ',
  update: 'UPDATE',
  remove: 'REMOVE',
};

const {create, read, update, remove} = ACCESS_LEVELS;

const USER = 'user';
const ORGANIZATION = 'organization';

const ADMIN = 'admin';
const EMPLOYEE = 'employee';

const ROLES = {
  admin: {
    value: ADMIN,
    accessLevels: {
      [USER]: [create, read, update, remove],
      [ORGANIZATION]: [create, read, update, remove],
    },
  },
  employee: {
    value: EMPLOYEE,
    accessLevels: {
      [USER]: [read, update],
      [ORGANIZATION]: [read],
    },
  },
};

const ROLES_VALUES = Object.values(ROLES).map((role) => role.value);

module.exports = {
  ACCESS_LEVELS,
  ROLES,
  ROLES_VALUES,
  USER,
  ORGANIZATION,
};
