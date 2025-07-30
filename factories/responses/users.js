const config = require('config');

const AppResponse = require('./AppResponse');
const {userSuccessTypes} = require('../../constants/responses/success/users');

module.exports = class UsersResponsesFactory {
  constructor() {}

  static userRegisteredSuccessfully() {
    return new AppResponse({
      message: 'User registered successfully',
      statusCode: 201,
      body: {type: userSuccessTypes.userRegisteredSuccessfully.value},
    });
  }

  static userLoggedInSuccessfully({user, isLoginRequest}) {
    return new AppResponse({
      message: 'User logged in successfully',
      statusCode: 200,
      body: {
        user,
        isLoginRequest,
        type: userSuccessTypes.userLoggedInSuccessfully.value,
      },
    });
  }

  static singleUserInfoRetrievedRes({user} = {}) {
    return new AppResponse({
      message: 'User info retrieved successfully',
      statusCode: 200,
      body: {user, type: userSuccessTypes.UserInfoRetrievedRes.value},
    });
  }

  static resetPasswordLinkGeneratedSuccessfully({resetToken, resetUrl}) {
    return new AppResponse({
      message: 'Reset password link sent successfully',
      statusCode: 200,
      body: {
        resetToken,
        resetUrl,
        type: userSuccessTypes.resetPasswordLinkGeneratedSuccessfully.value,
      },
    });
  }

  static passwordResetSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'Password reset successfully',
      body: {type: userSuccessTypes.passwordResetSuccessfully.value},
    });
  }

  static logoutSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'Logout successfully',
      body: {type: userSuccessTypes.logoutSuccessfully.value},
    });
  }

  static userVerifiedSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'User verified successfully',
      body: {type: userSuccessTypes.userVerifiedSuccessfully.value},
    });
  }

  static resendVerificationEmail() {
    return new AppResponse({
      statusCode: 200,
      message: 'Email Verification sent successfully',
      body: {type: userSuccessTypes.verificationEmailSentSuccessfully.value},
    });
  }

  static languageUpdatedSuccessfully({user} = {}) {
    return new AppResponse({
      message: 'Language updated successfully',
      statusCode: 200,
      body: {user, type: userSuccessTypes.languageUpdatedSuccessfully.value},
    });
  }
};
