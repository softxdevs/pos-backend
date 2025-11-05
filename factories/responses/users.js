const AppResponse = require('./app');

const {USER_SUCCESS_TYPES} = require('../../constants/responses/success/users');

const prepareUserResponse = ({user}) => {
  return {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phoneNo: user.phoneNo,
    language: user?.language,
    currentActiveOrganization: user.currentActiveOrganization,
  };
};

module.exports = class UsersResponsesFactories {
  constructor() {}

  static userRegisteredSuccessfully() {
    return new AppResponse({
      message: 'User registered successfully',
      statusCode: 201,
      body: {type: USER_SUCCESS_TYPES.userRegisteredSuccessfully.value},
    });
  }

  static userInvitedSuccessfully() {
    return new AppResponse({
      message: 'User invited successfully',
      statusCode: 201,
      body: {type: USER_SUCCESS_TYPES.userInvitedSuccessfully.value},
    });
  }
  static userLoggedInSuccessfully({user}) {
    const preparedUserResponse = prepareUserResponse({
      user: user,
    });

    return new AppResponse({
      message: 'User logged in successfully',
      statusCode: 200,
      body: {
        user: {
          ...preparedUserResponse,
        },
        type: USER_SUCCESS_TYPES.userLoggedInSuccessfully.value,
      },
    });
  }

  static singleUserInfoRetrievedRes({user} = {}) {
    const preparedUserResponse = prepareUserResponse({
      user: user,
    });

    return new AppResponse({
      message: 'User info retrieved successfully',
      statusCode: 200,
      body: {
        user: {
          ...preparedUserResponse,
        },
        type: USER_SUCCESS_TYPES.UserInfoRetrievedRes.value,
      },
    });
  }

  static resetPasswordLinkGeneratedSuccessfully() {
    return new AppResponse({
      message: 'Reset password link sent successfully',
      statusCode: 200,
      body: {
        type: USER_SUCCESS_TYPES.resetPasswordLinkGeneratedSuccessfully.value,
      },
    });
  }

  static passwordResetSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'Password reset successfully',
      body: {type: USER_SUCCESS_TYPES.passwordResetSuccessfully.value},
    });
  }

  static logoutSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'Logout successfully',
      body: {type: USER_SUCCESS_TYPES.logoutSuccessfully.value},
    });
  }

  static userVerifiedSuccessfully() {
    return new AppResponse({
      statusCode: 200,
      message: 'User verified successfully',
      body: {type: USER_SUCCESS_TYPES.userVerifiedSuccessfully.value},
    });
  }

  static resendVerificationEmail() {
    return new AppResponse({
      statusCode: 200,
      message: 'Email Verification sent successfully',
      body: {type: USER_SUCCESS_TYPES.verificationEmailSentSuccessfully.value},
    });
  }

  static languageUpdatedSuccessfully() {
    return new AppResponse({
      message: 'Language updated successfully',
      statusCode: 200,
      body: {type: USER_SUCCESS_TYPES.languageUpdatedSuccessfully.value},
    });
  }

  static otpRequired({token, OTPsRequired}) {
    return new AppResponse({
      message: 'OTP required',
      statusCode: 200,
      body: {
        token,
        OTPsRequired,
        type: USER_SUCCESS_TYPES.otpRequired.value,
      },
    });
  }

  static otpResentSuccessfully({token}) {
    return new AppResponse({
      message: 'OTP resent successfully',
      statusCode: 200,
      body: {
        token,
        type: USER_SUCCESS_TYPES.otpResentSuccessfully.value,
      },
    });
  }

  static profileUpdatedSuccessfully() {
    return new AppResponse({
      message: 'Profile updated successfully',
      statusCode: 200,
      body: {
        type: USER_SUCCESS_TYPES.profileUpdatedSuccessfully.value,
      },
    });
  }
};
