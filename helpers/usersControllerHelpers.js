const {accessConstants, usersConstants} = require('../constants');
const {TOKEN_TYPES} = require('../constants/generalConstant');
const {UsersErrorsFactories} = require('../factories');
const {PermissionsModel} = require('../models');
const GeneralServices = require('../services/generalServices');
const UsersServices = require('../services/usersServices');
const {isDocumentDuplicationError, getLocaleFromCookie} = require('../utils');
const actions = require('../utils/actions');

module.exports = class UsersControllerHelpers {
  // Create User With Check
  static createUser({data, session}) {
    return async function ({req}) {
      const {user, error} = await UsersServices.createUser({
        data,
        session,
        optionsInclude: ['organizations'],
      })({req});

      if (isDocumentDuplicationError({error})) {
        throw UsersErrorsFactories.userAlreadyRegisteredErr();
      }

      if (error) throw error;

      return user;
    };
  }

  // Create Organization
  static createOrganizationForUser({user, session}) {
    return async function ({req}) {
      const {error, organization} = await UsersServices.createUserOrganization({
        organizationData: {
          organizationName: `${user.firstName}'s Organization`,
          creatorId: user._id,
        },
        session,
      })({req});

      if (error) throw error;

      return organization;
    };
  }

  // Assign Permissions
  static assignDefaultPermissions({user, organization, session}) {
    return async function ({req}) {
      const {doc: permissions, error} = await GeneralServices.create({
        model: PermissionsModel,
        data: {
          userId: user._id,
          organizationId: organization._id,
          levels: {
            users: {
              view: [accessConstants.ACCESS_LEVELS.all],
              update: [accessConstants.ACCESS_LEVELS.all],
            },
            entities: {
              view: [accessConstants.ACCESS_LEVELS.all],
              update: [accessConstants.ACCESS_LEVELS.all],
              remove: [accessConstants.ACCESS_LEVELS.all],
            },
          },
        },
        session,
      })({req});

      if (error) throw error;

      return permissions;
    };
  }

  // Finalize User Creation
  static finalizeUserCreation({user, organization, permissions, session}) {
    return async function () {
      user.organizations.push({
        organizationId: organization._id,
        permissions: permissions._id,
        role: usersConstants.SYSTEM_ROLES.admin.value,
        isActive: true,
      });

      await user.save({session});

      return user;
    };
  }

  // Send Verification Email

  static sendVerificationEmail({user}) {
    return async function ({req}) {
      const generatedToken = user.generateToken({
        type: TOKEN_TYPES.verification.value,
      });

      await actions.users.verifyUser({
        user,
        locale: getLocaleFromCookie({req}),
        token: generatedToken,
      });
    };
  }
};
