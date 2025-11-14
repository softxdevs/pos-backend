const {TOKEN_TYPES} = require('../constants/generalConstant');
const {UsersErrorsFactories} = require('../factories');
const PermissionsServices = require('../services/permissionsServices');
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
  }) {
    return await wrapWithTransaction()({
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
          await PermissionsServices.createInitialPermissions({
            userId: user?._id,
            organizationId: organizationIdToAddTo,
            role,
            session,
          })({req});

        if (permissionsError) throw permissionsError;

        user.organizations.push({
          organizationId: organizationIdToAddTo,
          permissions: permissions._id,
          role,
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
