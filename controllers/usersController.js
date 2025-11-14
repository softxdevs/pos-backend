const config = require('config');

const mongoose = require('mongoose');

const {
  usersConstants,
  generalConstant: {secretKeyLength, TOKEN_TYPES},
} = require('../constants');

const {
  UsersErrorsFactories,
  GeneralErrorsFactories,
  UsersResponsesFactories,
  GeneralResponsesFactories,
} = require('../factories');
const {UsersControllerHelpers} = require('../helpers');
const {UsersModel} = require('../models');
const {UsersServices, GeneralServices} = require('../services');

const {
  jwtUtils,
  getLocaleFromCookie,
  isEnvProd,
  userUtils,
  otpUtils,
  generateRandomString,
  isDocumentDuplicationError,
} = require('../utils');
const actions = require('../utils/actions');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const {getCookieDomain} = require('../utils/urlUtils');

const decodeAndVerifyTokenAction = async ({
  token,
  secretKey = 'loginReset',
  tokenCanNotBeVerifiedErr = GeneralErrorsFactories.invalidTokenErr(),
  req,
}) => {
  const decodedToken = jwtUtils.decodeToken({token});

  if (!decodedToken) throw tokenCanNotBeVerifiedErr;

  const {user} = await UsersServices.getUserById({
    _id: decodedToken._id,
    options: {
      fieldsInclusion: {
        include: [`secretKeys.${secretKey}`],
      },
    },
  })({req});

  if (!user || !user?.secretKeys?.[secretKey]) throw tokenCanNotBeVerifiedErr;

  const verifiedTokenData = jwtUtils.verifyToken({
    token,
    dbSecretKey: user.secretKeys[secretKey],
  });

  if (!verifiedTokenData) throw tokenCanNotBeVerifiedErr;

  return {user, verifiedTokenData};
};

module.exports = class UsersController {
  static async createUser(req, res, next) {
    const data = req.body;

    const user = await UsersControllerHelpers.addUserToSystem({
      dataToCreateOrUpdate: data,
      role: usersConstants.SYSTEM_ROLES.admin.value,
    })({
      req,
    });

    UsersControllerHelpers.sendVerificationEmail({user})({req});

    return UsersResponsesFactories.userRegisteredSuccessfully();
  }

  static async inviteUser(req, res, next) {
    const {email, role} = req.body;

    const token = req.extra.jwtToken;

    const organizationId = token.user.currentActiveOrganization.organizationId;

    // Check if the user with the given email already exists
    const {user: existingUser} = await UsersServices.getUserByEmail({
      email,
      optionsInclude: ['organizations'],
    })({req});

    const isUserPartOfCurrentOrganization = existingUser?.organizations.some(
      (org) => org.organizationId.toString() === organizationId
    );

    // If the user exists and is already part of the organization, return an error
    if (isUserPartOfCurrentOrganization)
      throw UsersErrorsFactories.userAlreadyRegisteredErr();

    const user = await UsersControllerHelpers.addUserToSystem({
      dataToCreateOrUpdate: {email},
      existingUserMongoDoc: existingUser,
      organizationIdToAddTo: organizationId,
      role,
    })({
      req,
    });

    UsersControllerHelpers.sendVerificationEmail({user})({req});

    return UsersResponsesFactories.userInvitedSuccessfully();
  }

  static async verifyInvitedUser(req, res, next) {
    const {password, firstName, lastName} = req.body;
    const token = req.params.token;

    const {user} = await decodeAndVerifyTokenAction({
      token,
      secretKey: 'invitation',
      tokenCanNotBeVerifiedErr: UsersErrorsFactories.invalidTokenErr(),
      req,
    });

    user.password = password;
    user.firstName = firstName;
    user.lastName = lastName;
    user.isVerified = true;
    user.secretKeys.invitation = undefined;

    await user.save();

    return UsersResponsesFactories.userVerifiedSuccessfully();
  }

  static async getLoggedInUserInformation(req, res, next) {
    const {success, user, error} = await UsersServices.getUserById({
      _id: req.extra.jwtToken.user._id,
      options: {
        fieldsInclusion: {
          // Include organizations so currentActiveOrganization virtual is available
          include: ['organizations'],
        },
      },
    })({req});

    if (!success) throw error;

    if (!user) throw UsersErrorsFactories.userNotFoundErr();

    return UsersResponsesFactories.singleUserInfoRetrievedRes({
      user: userUtils.sanitizeUser({user: user}),
    });
  }

  static async loginUser(req, res, next) {
    const inputData = req.body;

    const {
      success: isSuccessful,
      user: userToLogin,
      error,
    } = await UsersServices.getUserByEmail({
      email: inputData.email,

      // secretKeys.auth is included as the user will be set in the entities and further used by the refresh token and needs the auth to refresh
      optionsInclude: ['password', 'organizations', 'secretKeys.auth'],
    })({req});

    if (!isSuccessful) throw error;

    if (!userToLogin || !userToLogin.password)
      throw UsersErrorsFactories.wrongEmailOrPasswordErr();

    const {
      success,
      isPasswordVerified,
      error: verificationError,
    } = await UsersServices.verifyUserPassword({
      inputPassword: inputData.password,
      dbPassword: userToLogin.password,
    })({req});

    if (!success) throw verificationError;

    if (!isPasswordVerified)
      throw UsersErrorsFactories.wrongEmailOrPasswordErr();

    if (!userToLogin.isVerified)
      throw UsersErrorsFactories.userNotVerifiedErr();

    userToLogin.password = undefined;

    req.extra.entities.user = userToLogin;
    req.extra.flags.needsToFetchUserInRefreshTokenMiddleware = true;

    return UsersResponsesFactories.userLoggedInSuccessfully({
      user: userUtils.sanitizeUser({user: userToLogin}),
    });
  }

  static async regenerateOtp(req, res, next) {
    const inputData = req.body;

    const decodedToken = jwtUtils.decodeToken({token: inputData.token});

    if (!decodedToken) throw UsersErrorsFactories.otpInvalidOrExpiredErr();

    const {isOtpRegenerationAllowed} = otpUtils.verifyRegenerateOtpTokenAllowed(
      {
        decodedToken,
      }
    );

    if (!isOtpRegenerationAllowed)
      throw UsersErrorsFactories.otpRegenerateTooSoonErr();

    const {
      success: isSuccessful,
      user: retrievedUser,
      error,
    } = await UsersServices.getUserById({
      _id: decodedToken._id,
    })({req});

    if (!isSuccessful) throw error;

    if (!retrievedUser) throw UsersErrorsFactories.userNotFoundErr();

    const {
      plainOtpForEmail,
      otpJwtTokenForEmail,
      plainOtpForPhone,
      otpJwtTokenForPhone,
      dbSecretKey,
    } = await otpUtils.createOTPs({
      neededOTPs: {
        email: decodedToken?.isOtpForEmail,
        phone: decodedToken?.isOtpForPhone,
      },
    });

    retrievedUser.secretKeys.otp = dbSecretKey;

    retrievedUser.OTPs.email = otpJwtTokenForEmail;
    retrievedUser.OTPs.phone = otpJwtTokenForPhone;

    await retrievedUser.save();

    await actions.users.sendOtp.multiple({
      user: retrievedUser,
      OTPs: {
        ...(decodedToken?.isOtpForEmail ? {email: plainOtpForEmail} : {}),
        ...(decodedToken?.isOtpForPhone ? {phone: plainOtpForPhone} : {}),
      },
    });

    const {token} = otpUtils.generateOtpJwtToken({
      payload: {
        _id: retrievedUser._id,
        ...(decodedToken?.isOtpForEmail ? {isOtpForEmail: true} : {}), // This token is used to send the OTP to the user's email
        ...(decodedToken?.isOtpForPhone ? {isOtpForPhone: true} : {}), // This token is used to send the OTP to the user's phone
      },
      isRegenerateAllowTimeNeeded: true,
    });

    return UsersResponsesFactories.otpResentSuccessfully({
      token,
    });
  }

  static async forgetPassword(req, res, next) {
    const {success, user, error} = await UsersServices.getUserByEmail({
      email: req.body.email,
    })({req});

    if (!success) throw error;

    if (!user)
      return UsersResponsesFactories.resetPasswordLinkGeneratedSuccessfully();

    const resetToken = user.generateToken({type: TOKEN_TYPES.loginReset.value});
    await user.save();

    await actions.users.resetPassword({
      user,
      resetToken,
      locale: getLocaleFromCookie({req}),
    });

    return UsersResponsesFactories.resetPasswordLinkGeneratedSuccessfully();
  }

  static async resetPassword(req, res, next) {
    const newPassword = req.body.password;
    const token = req.params.token;

    const {verifiedTokenData} = await decodeAndVerifyTokenAction({
      token,
      secretKey: 'loginReset',
      tokenCanNotBeVerifiedErr: UsersErrorsFactories.invalidTokenErr(),
      req,
    });

    const resetArgs = {
      _id: verifiedTokenData._id,
      newPassword,
    };

    const {isDocumentUpdated, error} = await UsersServices.resetPassword({
      resetArgs,
    })({req});

    if (error) throw error;

    if (!isDocumentUpdated) throw UsersErrorsFactories.loginResetTokenUserErr();

    return UsersResponsesFactories.passwordResetSuccessfully();
  }

  static async logout(req, res, next) {
    const BASE_URL = config.get('frontendURL');
    const cookieDomain = getCookieDomain({url: BASE_URL});
    const cookieName = getTokenHeaderName();

    res.clearCookie(cookieName, {
      path: '/',
      ...(isEnvProd && {domain: cookieDomain}),
    });

    return UsersResponsesFactories.logoutSuccessfully();
  }

  static async verifyUser(req, res, next) {
    const {token} = req.params;

    const {user, verifiedTokenData} = await decodeAndVerifyTokenAction({
      token,
      secretKey: 'verification',
      tokenCanNotBeVerifiedErr: UsersErrorsFactories.invalidTokenErr(),
      req,
    });

    if (user.isVerified) throw UsersErrorsFactories.userAlreadyVerifiedErr();

    const {error: verificationError, isDocumentUpdated} =
      await UsersServices.verifyUser({
        _id: verifiedTokenData._id,
      })({req});
    if (verificationError) throw verificationError;

    if (isDocumentUpdated)
      return UsersResponsesFactories.userVerifiedSuccessfully();
  }

  static async regenerateVerifyToken(req, res, next) {
    const {email} = req.body;

    const {success, user, error} = await UsersServices.getUserByEmail({
      email,
      optionsInclude: ['secretKeys.verification'],
    })({req});

    if (!success) throw error;

    if (!user?.secretKeys?.verification)
      throw GeneralErrorsFactories.badRequestErr();

    const generatedToken = user.generateToken({
      type: TOKEN_TYPES.verification.value,
    });

    await user.save();

    await actions.users.verifyUser({user, token: generatedToken});

    return UsersResponsesFactories.resendVerificationEmail();
  }

  static async deleteUser(req, res, next) {
    const userId = req.params._id;

    const {doc, error} = await GeneralServices.findByIdAndDelete({
      model: UsersModel,
      _id: userId,
      options: {},
    })({req});
    if (error) throw error;
    if (doc)
      return GeneralResponsesFactories.dataDeletedSuccessfully({
        data: doc,
        key: 'user',
      });
    else throw UsersErrorsFactories.userNotFoundErr();
  }

  static async updateUserLanguage(req, res, next) {
    const userId = req.extra.jwtToken.user._id;
    const {language} = req.body;

    const updateArgs = {userId, language};

    const {success, error} = await UsersServices.updateUserLanguage({
      updateArgs,
    })({req});

    if (!success) throw error;

    return UsersResponsesFactories.languageUpdatedSuccessfully();
  }

  static async updateProfile(req, res, next) {
    const loggedInUser = req.extra.jwtToken.user;
    const data = req.body;

    // Check if current password is provided
    const hasCurrentPassword = Boolean(data.currentPassword);

    let session = null;

    try {
      session = await mongoose.startSession();
      session.startTransaction();

      const {
        success: isSuccessful,
        user: retrievedUser,
        error: gettingUserErr,
      } = await UsersServices.getUserById({
        _id: loggedInUser._id,
        options: {
          fieldsInclusion: {
            include: ['password', 'organizations'],
          },
        },
      })({req});

      if (!isSuccessful) throw gettingUserErr;

      //Update the password
      if (hasCurrentPassword) {
        const {isPasswordVerified, error: verificationError} =
          await UsersServices.verifyUserPassword({
            inputPassword: data.currentPassword,
            dbPassword: retrievedUser.password,
          })({req});

        if (verificationError) throw verificationError;

        if (!isPasswordVerified)
          throw UsersErrorsFactories.wrongCurrentPasswordErr();

        data.password = data.newPassword;
        data.currentPassword = undefined;
      }

      const {error: updatingUserErr} = await GeneralServices.updateOne({
        model: UsersModel,
        query: {_id: loggedInUser._id},
        data,
        session,
      })({req});
      if (isDocumentDuplicationError({error: updatingUserErr})) {
        throw UsersErrorsFactories.userAlreadyRegisteredErr();
      }

      if (updatingUserErr) throw updatingUserErr;

      if (data.isLogoutFromAllDevices) {
        retrievedUser.secretKeys.auth = generateRandomString({
          length: secretKeyLength,
        });
      }

      await retrievedUser.save({session});

      req.extra.flags.needsToFetchUserInRefreshTokenMiddleware = true;

      await session.commitTransaction();

      return UsersResponsesFactories.profileUpdatedSuccessfully();
    } catch (error) {
      if (session) await session.abortTransaction();
      throw error;
    } finally {
      if (session) session.endSession();
    }
  }
};
