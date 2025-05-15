const {AuthErrors, GeneralErrorsFactory} = require('../factories');
const {PermissionsModel} = require('../models');
const {GeneralServices} = require('../services');

const {aclUtils} = require('../utils');

module.exports =
  ({permissionKey, entityToCheck, resourcesIdsValueORFunction}) =>
  async (req, _, next) => {
    let resourcesIds;

    try {
      if (resourcesIdsValueORFunction) {
        resourcesIds = aclUtils.extractResourcesIds({
          resourcesIdsValueORFunction,
          req,
        });
      }

      if (!resourcesIds && req.params._id) {
        resourcesIds = [req.params._id];
      }

      const userId = req.jwtToken.user._id;

      const {role, organizationId} =
        req.jwtToken.user.currentActiveOrganization;

      req.extraQueries = aclUtils.buildOrganizationQuery({
        entityToCheck,
        organizationId,
      });

      const {
        isCustomPermissions,
        isAccessAllowed,
        entityPermissionDoesNotExists,
      } = aclUtils.getEntityAclAndCustomFlag({
        entityToCheck,
        permissionKey,
        role,
      });

      if (entityPermissionDoesNotExists)
        return next(
          GeneralErrorsFactory.badRequestErr({
            customMessage: 'Permission does not exist',
          })
        );

      if (!isAccessAllowed) return next(AuthErrors.unauthorized());

      if (!isCustomPermissions) return next();

      const {doc: permissions, error} = await GeneralServices.findOne({
        model: PermissionsModel,
        query: {userId, organizationId},
      });
      if (error) throw error;
      if (!permissions) return next(AuthErrors.unauthorized());

      const {isAllowedAccess, restrictedEntitiesIds} =
        aclUtils.isCustomAccessAllowed({
          permissions,
          entityToCheck,
          permissionKey,
          resourcesIds,
        });

      if (!isAllowedAccess) return next(AuthErrors.unauthorized());

      // Add IDs to request for controller filtering
      if (restrictedEntitiesIds)
        req.extraQueries = aclUtils.buildIdExtraQuery({
          restrictedEntitiesIds,
          originalExtraQuery: req.extraQueries,
        });

      next();
    } catch (error) {
      return next(GeneralErrorsFactory.internalErr());
    }
  };
