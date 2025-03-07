const {AuthErrors, GeneralErrorsFactory} = require('../factories');
const {PermissionsModel} = require('../models');
const {GeneralServices} = require('../services');

module.exports =
  ({requestedAccess}) =>
  async (req, _, next) => {
    try {
      const currentOrganization = req.jwtToken.user.currentOrganization;
      const {doc, error} = await GeneralServices.findOne({
        model: PermissionsModel,
        query: {
          _id: req.jwtToken.user.permissions.current._id,
        },
      });
      if (error) throw error;
      const {permissions} = doc.organizations.find(
        (organization) =>
          organization.organizationId.toString() === currentOrganization
      );

      const isAccessAllowed = permissions.includes(requestedAccess);

      if (!isAccessAllowed) return next(AuthErrors.unauthorized());
      next();
    } catch (error) {
      next(GeneralErrorsFactory.internalErr());
    }
  };
