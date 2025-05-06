const {AuthErrors, GeneralErrorsFactory} = require('../factories');
const {PermissionsModel} = require('../models');
const {GeneralServices} = require('../services');

const {aclUtils} = require('../utils');

module.exports =
  ({permissionKey, entityToCheck, extraQueryField}) =>
  async (req, _, next) => {
    try {
      const userId = req.jwtToken.user._id;

      const {role, organizationId} =
        req.jwtToken.user.currentActiveOrganization;

      req.extraQuery = {
        organizationId,
      };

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

      const {isCustomAccess, entityIdsToCheck} = aclUtils.isCustomAccessAllowed(
        {
          permissions,
          entityToCheck,
          permissionKey,
          resourceId: req.params._id,
        }
      );

      if (!isCustomAccess) return next(AuthErrors.unauthorized());

      // Add IDs to request for controller filtering
      if (entityIdsToCheck)
        req.extraQuery[extraQueryField] = {
          $in: entityIdsToCheck,
        };

      next();
    } catch (error) {
      return next(GeneralErrorsFactory.internalErr());
    }
  };
