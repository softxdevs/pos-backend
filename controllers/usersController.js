const config = require('config');
const {UsersServices} = require('../services');
const actions = require('../utils/actions');
const {
  UsersErrorsFactory,
  GeneralErrorsFactory,
  UsersResponsesFactory,
  UsersEntityFactory,
} = require('../factories');

const {jwtUtils} = require('../utils');

module.exports = class UsersController {
  static async createUser(req, res, next) {
    const data = req.body;

    let isUserFound = await UsersServices.getUserByEmail(data.email);
    if (isUserFound) return next(UsersErrorsFactory.userAlreadyRegisteredErr());

    const {success, err, user} = await UsersServices.createUser(data);

    if (success) {
      await actions.users.verifyUser({user});
      return next(UsersResponsesFactory.userRegisteredSuccessfully());
    } else throw err;
  }

  static async getLoggedInUserInformation(req, res, next) {
    try {
      let user = await UsersServices.getUserById({id: req.jwtToken.user.id});
      if (!user) return next(UsersErrorsFactory.userNotFoundErr());

      return next(
        UsersResponsesFactory.singleUserInfoRetrievedRes({
          user: UsersEntityFactory.cleanUserObj({user}),
        })
      );
    } catch (err) {
      return next(GeneralErrorsFactory.internalErr({err}));
    }
  }

  static async loginUser(req, res, next) {
    const inputData = req.body;

    const userToLogin = await UsersServices.getUserByEmail(inputData.email);

    if (!userToLogin) return next(UsersErrorsFactory.wrongEmailOrPasswordErr());

    if (!userToLogin.isVerified)
      return next(UsersErrorsFactory.userNotVerifiedErr());

    const {success, err} = await UsersServices.verifyUserPassword({
      inputPassword: inputData.password,
      dbPassword: userToLogin.password,
    });

    if (err) throw err;

    if (success) {
      const user = UsersEntityFactory.cleanUserObj({
        user: userToLogin,
      });

      const data = {user};

      return next(UsersResponsesFactory.userLoggedInSuccessfully({user: data}));
    } else {
      return next(UsersErrorsFactory.wrongEmailOrPasswordErr());
    }
  }

  static async forgetPassword(req, res, next) {
    const user = await UsersServices.getUserByEmail(req.body.email);
    if (!user) return next(UsersErrorsFactory.userNotFoundErr());

    const resetToken = user.generateResetToken();
    await user.save();

    const domain = config.get('frontendURL');
    const url = `${domain}/auth/reset/${resetToken}`;

    const data = {resetToken, resetUrl: url};

    await actions.users.resetPassword({user, resetUrl: url});

    next(UsersResponsesFactory.resetPasswordLinkGeneratedSuccessfully({data}));
  }

  static async resetPassword(req, res, next) {
    const newPassword = req.body.password;
    const token = req.params.token;

    const decodedToken = jwtUtils.verifyToken({token});
    if (!decodedToken) return next(UsersErrorsFactory.loginResetTokenErr());

    const resetArgs = {email: decodedToken.email, newPassword, token};
    const {user} = await UsersServices.resetPassword(resetArgs);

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

    const retrievedUser = await UsersServices.getUserById({
      id: decodedToken.id,
    });

    if (retrievedUser.isVerified)
      return next(UsersErrorsFactory.userAlreadyVerifiedErr());

    const {success, err} = await UsersServices.verifyUser(decodedToken);

    if (success) return next(UsersResponsesFactory.userVerifiedSuccessfully());
    else throw err;
  }

  static async regenerateVerifyToken(req, res, next) {
    const {email} = req.body;

    const user = await UsersServices.getUserByEmail(email);

    if (!user?.verificationToken)
      return next(GeneralErrorsFactory.badRequestErr());

    user.generateVerificationToken();
    await user.save();

    await actions.users.verifyUser({user});

    next(UsersResponsesFactory.resendVerificationEmail());
  }
};
