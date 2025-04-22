const {AuthErrors, GeneralErrorsFactory} = require('../factories');
const {PermissionsModel} = require('../models');
const {GeneralServices} = require('../services');

const {aclUtils} = require('../utils');

module.exports =
  ({permissionKey, entityToCheck}) =>
  async (req, _, next) => {
    try {
      const userId = req.jwtToken.user._id;

      const {role, organizationId} =
        req.jwtToken.user.currentActiveOrganization;

      const {entityAcl, isCustomPermission} =
        aclUtils.getEntityAclAndCustomFlag({entityToCheck, permissionKey});
      if (!entityAcl) return next(AuthErrors.unauthorized());

      if (isCustomPermission) {
        const {doc: permissions, error} = await GeneralServices.findOne({
          model: PermissionsModel,
          query: {userId, organizationId},
        });
        if (error) throw error;
        if (!permissions) return next(AuthErrors.unauthorized());

        const hasAccess = aclUtils.isCustomAccessAllowed({
          permissions,
          entityToCheck,
          permissionKey,
          resourceId: req.params._id,
        });

        if (!hasAccess) return next(AuthErrors.unauthorized());

        return next();
      }

      const isAccessAllowed = entityAcl.allowedRoles.includes(role);

      if (!isAccessAllowed) return next(AuthErrors.unauthorized());

      next();
    } catch (error) {
      return next(GeneralErrorsFactory.internalErr());
    }
  };
