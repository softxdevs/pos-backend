const {ACCESS_LEVELS, ACL_ACTIONS} = require('../constants/aclConstants');

const isCustomAccessAllowed = ({
  permissions,
  entityToCheck,
  permissionKey,
  resourceId,
}) => {
  const userAccessLevel = permissions.levels[entityToCheck][permissionKey];

  if (userAccessLevel.includes(ACCESS_LEVELS.all)) return true;

  if (userAccessLevel.includes(ACCESS_LEVELS.none)) return false;

  // If a specific resource ID is provided, check if the user has access to it. Return true if they do, false otherwise
  // If no resource ID is provided , may be user is trying to access all resources e.g getAllUsers etc .In this case it returns false because user is employee and he should not be able to access all resources . He can only access his own resources and resources assign to him
  return !!(resourceId && userAccessLevel.includes(resourceId));
};

const getEntityAclAndCustomFlag = ({entityToCheck, permissionKey, role}) => {
  const entityAcl = ACL_ACTIONS[entityToCheck][permissionKey]; // Get the ACL rule for the given entity and permission key e.g { allowedRoles: [ 'admin' ], isCustom: true }
  const isAccessAllowed = entityAcl?.allowedRoles.includes(role); // Check if the user's role is allowed for this permission

  const isCustomPermissions = !!entityAcl?.isCustom; // Determine if the permission requires custom access logic
  const entityPermissionDoesNotExists = !entityAcl; // Check if the entity permission does not exist

  return {isCustomPermissions, isAccessAllowed, entityPermissionDoesNotExists};
};

module.exports = {
  isCustomAccessAllowed,
  getEntityAclAndCustomFlag,
};
