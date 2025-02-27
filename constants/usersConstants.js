module.exports.ACCESS_LEVELS = {
  create: 'CREATE',
  read: 'READ',
  update: 'UPDATE',
  delete: 'DELETE',
};
const levels = this.ACCESS_LEVELS;

module.exports.ROLES = {
  admin: {
    value: 'admin',
    accessLevels: [levels.create, levels.read, levels.update, levels.delete],
  },
  employee: {
    value: 'employee',
    accessLevels: [levels.read, levels.update],
  },
};
module.exports.ROLES_VALUES = Object.values(this.ROLES).map(
  (role) => role.value
);
