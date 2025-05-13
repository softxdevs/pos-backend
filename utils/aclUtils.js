const {ACCESS_LEVELS, ACL_ACTIONS} = require('../constants/aclConstants');

const isCustomAccessAllowed = ({
  permissions,
  entityToCheck,
  permissionKey,
  resourceId,
}) => {
  const userAccessLevel = permissions.levels[entityToCheck][permissionKey];

  // Case 1: empty access level
  if (userAccessLevel?.length === 0)
    return {isAllowedAccess: true, restrictedEntitiesIds: []};

  // Case 2: No access
  if (userAccessLevel.includes(ACCESS_LEVELS.none))
    return {isAllowedAccess: false, restrictedEntitiesIds: null};

  // Case 2: Full access
  if (userAccessLevel.includes(ACCESS_LEVELS.all))
    return {
      isAllowedAccess: true,
      restrictedEntitiesIds: resourceId ? [resourceId] : null,
    };

  // Case 4: Specific resource check
  if (resourceId)
    return {
      isAllowedAccess: userAccessLevel.includes(resourceId),
      restrictedEntitiesIds: [resourceId],
    };

  // Case 5: Collection request - return IDs for filtering
  return {
    isAllowedAccess: true, // Changed from false to true
    restrictedEntitiesIds: userAccessLevel,
  };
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
