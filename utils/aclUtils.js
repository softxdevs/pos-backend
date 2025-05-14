const {
  ACCESS_LEVELS,
  ACL_ACTIONS,
  SYSTEM_ENTITIES,
} = require('../constants/aclConstants');

const isCustomAccessAllowed = ({
  permissions,
  entityToCheck,
  permissionKey,
  resourceIds,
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
      restrictedEntitiesIds: resourceIds?.length ? resourceIds : null,
    };

  // Case 4: Specific resource check
  if (resourceIds?.length > 0) {
    const allowed = resourceIds.every((id) => userAccessLevel.includes(id));

    return {
      isAllowedAccess: allowed,
      restrictedEntitiesIds: allowed ? resourceIds : null,
    };
  }

  // Case 5: Collection request - return IDs for filtering
  return {
    isAllowedAccess: true,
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

function buildIdInQuery({restrictedEntitiesIds}) {
  return {$in: restrictedEntitiesIds};
}

function buildOrganizationQuery({entityToCheck, organizationId}) {
  return {
    organizationId,
    entityToCheck,
  };
}

function attachExtraQueriesFromOptions({query, options}) {
  const {extraQueries = {}} = options;
  const {organizationId, entityToCheck, ...otherConditions} = extraQueries;

  const isUserEntity = entityToCheck === SYSTEM_ENTITIES.users.value;

  const organizationQuery = organizationId
    ? isUserEntity
      ? {'organizations.organizationId': organizationId}
      : {organizationId}
    : null;

  return {
    ...query,
    ...organizationQuery,
    ...otherConditions,
  };
}

module.exports = {
  isCustomAccessAllowed,
  getEntityAclAndCustomFlag,
  buildIdInQuery,
  buildOrganizationQuery,
  attachExtraQueriesFromOptions,
};
