const {accessConstants, usersConstants} = require('../constants');
const {TOKEN_TYPES} = require('../constants/generalConstant');
const {UsersErrorsFactories} = require('../factories');
const {PermissionsModel} = require('../models');
const GeneralServices = require('../services/generalServices');
const UsersServices = require('../services/usersServices');
const {isDocumentDuplicationError, getLocaleFromCookie} = require('../utils');
const actions = require('../utils/actions');
const {wrapWithTransaction} = require('../utils/mongooseUtils');

module.exports = class UsersControllerHelpers {
  // Add user to system
  static async addUserToSystem({
    dataToCreateOrUpdate = null,
    existingUserMongoDoc = null,
    organizationIdToAddTo = null,
    role,
    req = {},
    requireSession = false,
  }) {
    return await wrapWithTransaction({requireSession})({
      fn: async (session) => {
        let user = existingUserMongoDoc;

        if (!existingUserMongoDoc) {
          const {user: createdUser, error} = await UsersServices.createUser({
            data: dataToCreateOrUpdate,
            session,
            optionsInclude: ['organizations'],
          })({req});

          if (isDocumentDuplicationError({error})) {
            throw UsersErrorsFactories.userAlreadyRegisteredErr();
          }

          if (error) throw error;

          user = createdUser;
        }

        if (!organizationIdToAddTo) {
          const {error: organizationError, organization: createdOrganization} =
            await UsersServices.createUserOrganization({
              organizationData: {
                organizationName: `${user.firstName}'s Organization`,
                creatorId: user._id,
              },
              session,
            })({req});

          if (organizationError) throw organizationError;

          organizationIdToAddTo = createdOrganization?._id;
        }

        const {doc: permissions, error: permissionsError} =
          await GeneralServices.create({
            model: PermissionsModel,
            data: {
              userId: user._id,
              organizationId: organizationIdToAddTo,
              levels: {
                users: {
                  view: [accessConstants.ACCESS_LEVELS.all],
                  update: [accessConstants.ACCESS_LEVELS.all],
                },
                ...(role !== usersConstants.SYSTEM_ROLES.employee.value && {
                  entities: {
                    view: [accessConstants.ACCESS_LEVELS.all],
                    update: [accessConstants.ACCESS_LEVELS.all],
                    remove: [accessConstants.ACCESS_LEVELS.all],
                  },
                }),
              },
            },
            session,
          })({req});

        if (permissionsError) throw permissionsError;

        user.organizations.push({
          organizationId: organizationIdToAddTo,
          permissions: permissions._id,
          role: role ?? usersConstants.SYSTEM_ROLES.admin.value,
          isActive: !existingUserMongoDoc,
        });

        await user.save({session});

        return user;
      },
    });
  }

  // Send Verification Email

  static async sendVerificationEmail({user, req}) {
    const generatedToken = user.generateToken({
      type: TOKEN_TYPES.verification.value,
    });

    await actions.users.verifyUser({
      user,
      locale: getLocaleFromCookie({req}),
      token: generatedToken,
    });
  }

  static async sendInvitationEmail({user, req}) {
    const generatedToken = user.generateToken({
      type: TOKEN_TYPES.invitation.value,
    });

    await actions.users.inviteUser({
      user,
      locale: getLocaleFromCookie({req}),
      token: generatedToken,
    });
  }
};
