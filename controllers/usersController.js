const config = require('config');
const mongoose = require('mongoose');
const {UsersServices, GeneralServices} = require('../services');
const actions = require('../utils/actions');
const {jwtUtils} = require('../utils');

const {
  UsersErrorsFactory,
  GeneralErrorsFactory,
  UsersResponsesFactory,
  GeneralResponsesFactory,
} = require('../factories');

const {getCookieDomain} = require('../utils/urlUtils');
const {PermissionsModel, UsersModel} = require('../models');
const {usersConstants} = require('../constants');

module.exports = class UsersController {
  static async createUser(req, res, next) {
    const data = req.body;

    let session = null;

    try {
      const {user: existingUser, error} = await UsersServices.getUserByEmail({
        email: data.email,
      });

      if (error) throw error;

      if (existingUser)
        return next(UsersErrorsFactory.userAlreadyRegisteredErr());

      session = await mongoose.startSession();
      session.startTransaction();

      const {user: createdUser, error: userCreationError} =
        await UsersServices.createUser({
          data,
          session,
        });

      if (userCreationError) throw userCreationError;

      createdUser.generateVerificationToken();

      await createdUser.save({session});

      const {error: organizationError, organization} =
        await UsersServices.createUserOrganization({
          organizationData: {
            organizationName: `${data.firstName}'s Organization`,
            creatorId: createdUser._id,
          },
          session,
        });

      if (organizationError) throw organizationError;

      const organizationId = organization._id;

      const {doc: permissions, error: createPermissionError} =
        await GeneralServices.create({
          model: PermissionsModel,
          data: {
            organizations: [
              {
                organizationId,
                role: usersConstants.SYSTEM_ROLES.admin.value,
                isActive: true,
              },
            ],
          },
          session,
        });

      if (createPermissionError) throw createPermissionError;

      const {error: updateUserError} = await GeneralServices.findByIdAndUpdate({
        _id: createdUser._id,
        data: {
          permissions: permissions._id,
        },
        model: UsersModel,
        session,
      });
      if (updateUserError) throw updateUserError;

      await actions.users.verifyUser({user: createdUser});
      await session.commitTransaction();

      next(UsersResponsesFactory.userRegisteredSuccessfully());
    } catch (error) {
      if (session) await session.abortTransaction();
      throw error;
    } finally {
      if (session) session.endSession();
    }
  }
  static async verifyEmployee(req, res, next) {
    const data = req.body;
    const token = req.params.token;

    const {doc: user} = await GeneralServices.findOne({
      query: {invitationToken: token},
      model: UsersModel,
    });

    if (!user) return next(UsersErrorsFactory.userAlreadyRegisteredErr());

    user.password = data.password;
    user.isVerified = true;
    user.invitationToken = undefined;

    await user.save();

    return next(UsersResponsesFactory.userRegisteredSuccessfully());
  }
  static async inviteEmployee(req, res, next) {
    const data = req.body;
    const token = req.jwtToken;
    const activeOrganization = token.user.permissions.current;

    let session = null;

    try {
      session = await mongoose.startSession();
      session.startTransaction();

      const {user} = await UsersServices.getUserByEmail({email: data.email});

      if (user) {
        await session.abortTransaction();

        return next(UsersErrorsFactory.userAlreadyRegisteredErr());
      }

      const {doc: createdUser, error} = await GeneralServices.create({
        data,
        model: UsersModel,
        session, // Pass session to ensure atomicity
      });

      if (error) throw error;

      createdUser.generateInvitationToken();

      await createdUser.save({session}); // Save user within the session

      const {doc: permissions, error: createPermissionError} =
        await GeneralServices.create({
          model: PermissionsModel,
          data: {
            organizations: [
              {
                organizationId: activeOrganization.organizationId,
                role: usersConstants.SYSTEM_ROLES.employee.value,
                isActive: true,
              },
            ],
          },
          session, // Pass session to ensure atomicity
        });

      if (createPermissionError) throw createPermissionError;

      const {error: updateUserError} = await GeneralServices.findByIdAndUpdate({
        _id: createdUser._id,
        data: {
          permissions: permissions._id,
        },
        model: UsersModel,
        session, // Pass session to ensure atomicity
      });

      if (updateUserError) throw updateUserError;

      await actions.users.inviteEmployee({user: createdUser});

      await session.commitTransaction(); // Commit the transaction

      return next(UsersResponsesFactory.employeeInvitedSuccessfully());
    } catch (error) {
      if (session) {
        await session.abortTransaction(); // Rollback the transaction on error
      }
      throw error;
    } finally {
      if (session) {
        session.endSession(); // Ensure the session is always ended
      }
    }
  }
  static async getLoggedInUserInformation(req, res, next) {
    const {success, user, error} = await UsersServices.getUserById({
      _id: req.jwtToken.user._id,
    });

    if (!success) throw error;

    if (!user) return next(UsersErrorsFactory.userNotFoundErr());

    return next(
      UsersResponsesFactory.singleUserInfoRetrievedRes({
        user,
      })
    );
  }

  static async loginUser(req, res, next) {
    const inputData = req.body;

    const {
      success: isSuccessful,
      user: userToLogin,
      error,
    } = await UsersServices.getUserByEmail({
      email: inputData.email,
      isPasswordRequired: true,
    });

    if (!isSuccessful) throw error;

    if (!userToLogin) return next(UsersErrorsFactory.wrongEmailOrPasswordErr());

    const {
      success,
      isPasswordVerified,
      error: verificationError,
    } = await UsersServices.verifyUserPassword({
      inputPassword: inputData.password,
      dbPassword: userToLogin.password,
    });

    if (!success) throw verificationError;

    if (!isPasswordVerified)
      return next(UsersErrorsFactory.wrongEmailOrPasswordErr());

    if (!userToLogin.isVerified)
      return next(UsersErrorsFactory.userNotVerifiedErr());

    userToLogin.password = undefined;

    return next(
      UsersResponsesFactory.userLoggedInSuccessfully({
        user: userToLogin,
        isLoginRequest: true,
      })
    );
  }

  static async forgetPassword(req, res, next) {
    const {success, user, error} = await UsersServices.getUserByEmail({
      email: req.body.email,
    });

    if (!success) throw error;

    if (!user) return next(UsersErrorsFactory.userNotFoundErr());

    const resetToken = user.generateResetToken();
    await user.save();

    const domain = config.get('frontendURL');
    const url = `${domain}/auth/reset/${resetToken}`;

    await actions.users.resetPassword({user, resetUrl: url});

    next(
      UsersResponsesFactory.resetPasswordLinkGeneratedSuccessfully({
        resetToken,
        resetUrl: url,
      })
    );
  }

  static async resetPassword(req, res, next) {
    const newPassword = req.body.password;
    const token = req.params.token;

    const decodedToken = jwtUtils.verifyToken({token});
    if (!decodedToken) return next(UsersErrorsFactory.loginResetTokenErr());

    const resetArgs = {email: decodedToken.email, newPassword, token};

    const {isDocumentUpdated, error} = await UsersServices.resetPassword({
      resetArgs,
    });

    if (error) throw error;

    if (!isDocumentUpdated)
      return next(UsersErrorsFactory.loginResetTokenUserErr());

    next(UsersResponsesFactory.passwordResetSuccessfully());
  }

  static async logout(req, res, next) {
    const BASE_URL = config.get('frontendURL');
    const cookieDomain = getCookieDomain(BASE_URL);
    const cookieName = config.get('tokenVariable');

    res.clearCookie(cookieName, {
      domain: cookieDomain,
      path: '/',
    });

    next(UsersResponsesFactory.logoutSuccessfully());
  }

  static async verifyUser(req, res, next) {
    const {token} = req.params;

    const decodedToken = jwtUtils.verifyToken({token});
    if (!decodedToken) return next(UsersErrorsFactory.loginResetTokenErr());

    const {
      success: isUserFound,
      user,
      error,
    } = await UsersServices.getUserById({
      _id: decodedToken._id,
    });

    if (!isUserFound) throw error;

    if (user.isVerified)
      return next(UsersErrorsFactory.userAlreadyVerifiedErr());

    const {error: verificationError, isDocumentUpdated} =
      await UsersServices.verifyUser({
        decodedToken,
      });
    if (verificationError) throw verificationError;

    if (!isDocumentUpdated)
      return next(UsersResponsesFactory.userVerifiedSuccessfully());
  }

  static async regenerateVerifyToken(req, res, next) {
    const {email} = req.body;

    const {success, user, error} = await UsersServices.getUserByEmail({email});

    if (!success) throw error;

    if (!user?.verificationToken)
      return next(GeneralErrorsFactory.badRequestErr());

    user.generateVerificationToken();
    await user.save();

    await actions.users.verifyUser({user});

    next(UsersResponsesFactory.resendVerificationEmail());
  }

  static async deleteUser(req, res, next) {
    const userId = req.params.id;

    const {doc, error} = await GeneralServices.findByIdAndDelete({
      model: UsersModel,
      _id: userId,
    });
    if (error) throw error;
    if (doc)
      next(
        GeneralResponsesFactory.dataDeletedSuccessfully({
          data: doc,
          key: 'user',
        })
      );
    else next(UsersErrorsFactory.userNotFoundErr());
  }
};
