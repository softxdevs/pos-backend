const config = require('config');
const {UsersServices, GeneralServices} = require('../services');
const actions = require('../utils/actions');
const {
  UsersErrorsFactory,
  GeneralErrorsFactory,
  UsersResponsesFactory,
  GeneralResponsesFactory,
} = require('../factories');
const mongoose = require('mongoose');
const {jwtUtils} = require('../utils');
const {UsersModel} = require('../models');

module.exports = class UsersController {
  static async createUser(req, res, next) {
    const data = req.body;
    data.email = data.email.toLowerCase();

    const {user: existingUser} = await UsersServices.getUserByEmail({
      email: data.email,
    });

    if (existingUser)
      return next(UsersErrorsFactory.userAlreadyRegisteredErr());

    const session = await mongoose.startSession();
    session.startTransaction();

    const {
      success,
      user: createdUser,
      error: creationError,
    } = await UsersServices.createUser({data, session});

    if (!success) {
      await session.abortTransaction();
      session.endSession();
      throw creationError;
    }

    createdUser.generateVerificationToken();
    await createdUser.save({session});

    const linkResult = await UsersServices.createUserOrganization({
      userId: createdUser._id,
      organizationData: {
        organizationName: `${data.firstName}'s Organization`,
        creatorId: createdUser._id,
      },
      session,
    });

    if (!linkResult.success) {
      await session.abortTransaction();
      session.endSession();
      throw linkResult.error;
    }

    await actions.users.verifyUser({user: createdUser});

    await session.commitTransaction();
    session.endSession();

    return next(UsersResponsesFactory.userRegisteredSuccessfully());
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
    const {success, user, error} = await UsersServices.resetPassword({
      resetArgs,
    });

    if (!success) throw error;

    if (!user) return next(UsersErrorsFactory.loginResetTokenUserErr());

    next(UsersResponsesFactory.passwordResetSuccessfully());
  }

  static async logout(req, res, next) {
    res.clearCookie(config.get('tokenVariable'));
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

    const {success, error: verificationError} = await UsersServices.verifyUser({
      decodedToken,
    });

    if (success) return next(UsersResponsesFactory.userVerifiedSuccessfully());
    else throw verificationError;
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
    const {doc, error} = await GeneralServices.deleteById({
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

  static async updateUserLanguage(req, res, next) {
    const userId = req.jwtToken.user._id;
    const {language} = req.body;

    const updateArgs = {userId, language};
    const {success, user, error} = await UsersServices.updateUserLanguage({
      updateArgs,
    });

    if (!success) throw error;

    if (!user) return next(UsersErrorsFactory.userNotFoundErr());

    next(UsersResponsesFactory.languageUpdatedSuccessfully({user}));
  }
};
