const config = require('config');
const {UsersServices} = require('../services');
const actions = require('../utils/actions');
const {
  UsersErrorsFactory,
  GeneralErrorsFactory,
  UsersResponsesFactory,
} = require('../factories');

const {jwtUtils} = require('../utils');

module.exports = class UsersController {
  static async createUser(req, res, next) {
    const data = req.body;

    let {
      success: isSuccessful,
      user: isUserFound,
      error,
    } = await UsersServices.getUserByEmail({email: data.email});

    if (!isSuccessful) throw error;

    if (isUserFound) return next(UsersErrorsFactory.userAlreadyRegisteredErr());

    const {
      success,
      user,
      error: creationError,
    } = await UsersServices.createUser({data});

    if (success) {
      await actions.users.verifyUser({user});
      return next(UsersResponsesFactory.userRegisteredSuccessfully());
    } else throw creationError;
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

  static async ipController(req, res, next) {
    let clientIP = req.ip;
    if (clientIP.startsWith('::ffff:')) {
      clientIP = clientIP.split(':').pop();
    }
    return next(UsersResponsesFactory.findUserIpResponse());
  }
};
