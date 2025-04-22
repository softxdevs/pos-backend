const {ACCESS_LEVELS} = require('../constants/aclConstants');

const isCustomAccessAllowed = ({
  permissions,
  entityToCheck,
  permissionKey,
  resourceId,
}) => {
  const userAccessLevel = permissions.levels[entityToCheck][permissionKey];

  if (userAccessLevel.includes(ACCESS_LEVELS.all)) return true;

  if (userAccessLevel.includes(ACCESS_LEVELS.none)) return false;

  return !!(resourceId && userAccessLevel.includes(resourceId));
};

module.exports = {
  isCustomAccessAllowed,
};
