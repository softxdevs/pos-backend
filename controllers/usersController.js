const config = require('config');
const mongoose = require('mongoose');

const {usersConstants, accessConstants} = require('../constants');
const {secretKeyLength, TOKEN_TYPES} = require('../constants/generalConstant');

const {
  UsersErrorsFactories,
  GeneralErrorsFactories,
  UsersResponsesFactories,
  GeneralResponsesFactories,
} = require('../factories');
const {PermissionsModel, UsersModel} = require('../models');
const {UsersServices, GeneralServices} = require('../services');

const {
  jwtUtils,
  getLocaleFromCookie,
  isDocumentDuplicationError,
  isEnvProd,
  generateRandomString,
  userUtils,
  otpUtils,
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

    let session = null;

    try {
      session = await mongoose.startSession();
      session.startTransaction();

      const {user: createdUser, error: userCreationError} =
        await UsersServices.createUser({
          data,
          session,
          optionsInclude: ['organizations'],
        })({req});
      if (isDocumentDuplicationError({error: userCreationError})) {
        throw UsersErrorsFactories.userAlreadyRegisteredErr();
      }

      if (userCreationError) throw userCreationError;

      const {error: organizationError, organization} =
        await UsersServices.createUserOrganization({
          organizationData: {
            organizationName: `${data.firstName}'s Organization`,
            creatorId: createdUser._id,
          },
          session,
        })({req});

      if (organizationError) throw organizationError;

      const organizationId = organization._id;

      const {doc: permissions, error: createPermissionError} =
        await GeneralServices.create({
          model: PermissionsModel,
          data: {
            userId: createdUser._id,
            organizationId,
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

      if (createPermissionError) throw createPermissionError;

      createdUser.organizations.push({
        organizationId,
        permissions: permissions._id,
        role: usersConstants.SYSTEM_ROLES.admin.value,
        isActive: true,
      });

      const generatedToken = createdUser.generateToken({
        type: TOKEN_TYPES.verification.value,
      });

      await createdUser.save({session});

      await actions.users.verifyUser({
        user: createdUser,
        locale: getLocaleFromCookie({req}),
        token: generatedToken,
      });

      await session.commitTransaction();

      next(UsersResponsesFactories.userRegisteredSuccessfully());
    } catch (error) {
      if (session) await session.abortTransaction();
      throw error;
    } finally {
      if (session) session.endSession();
    }
  }

  static async inviteUser(req, res, next) {
    const {email, role} = req.body;
    const token = req.extra.jwtToken;

    const organizationId = token.user.currentActiveOrganization.organizationId;

    let session = null;
    let invitedUser = null;

    try {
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

      session = await mongoose.startSession();
      session.startTransaction();

      if (existingUser) {
        // Reuse the existing user if found
        invitedUser = existingUser;
      } else {
        // Create a new user if not found
        const {doc, error} = await GeneralServices.create({
          data: {email},
          model: UsersModel,
          session,
          options: {
            fieldsInclusion: {include: ['organizations']},
            bypassExtraQueries: true,
          },
        })({req});

        if (error) throw error;
        invitedUser = doc;
      }

      const {doc: permissions, error: createPermissionError} =
        await GeneralServices.create({
          model: PermissionsModel,
          data: {
            userId: invitedUser._id,
            organizationId,
            levels: {
              users: {
                view: [invitedUser._id],
                update: [invitedUser._id],
              },
            },
          },
          session, // Pass session to ensure atomicity
          options: {
            bypassExtraQueries: true,
          },
        })({req});

      if (createPermissionError) throw createPermissionError;

      invitedUser.organizations.push({
        organizationId,
        permissions: permissions._id,
        role,
        isActive: !existingUser,
      });

      const generatedToken = invitedUser.generateToken({
        type: TOKEN_TYPES.invitation.value,
      });

      await invitedUser.save({session}); // Save user within the session

      await actions.users.inviteUser({
        user: invitedUser,
        locale: getLocaleFromCookie({req}),
        token: generatedToken,
      });

      await session.commitTransaction(); // Commit the transaction

      return next(UsersResponsesFactories.userInvitedSuccessfully());
    } catch (error) {
      if (session) await session.abortTransaction(); // Rollback the transaction on error

      throw error;
    } finally {
      if (session) session.endSession(); // Ensure the session is always ended
    }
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

    return next(UsersResponsesFactories.userVerifiedSuccessfully());
  }

  static async getLoggedInUserInformation(req, res, next) {
    const {success, user, error} = await UsersServices.getUserById({
      _id: req.extra.jwtToken.user._id,
      options: {
        fieldsInclusion: {
          // Include organizations so currentActiveOrganization virtual is available
          include: ['secretKeys.auth', 'organizations'],
        },
      },
    })({req});

    if (!success) throw error;

    if (!user) throw UsersErrorsFactories.userNotFoundErr();

    // Keep req user enriched to allow downstream middlewares (like refresh token)
    // to correctly compute currentActiveOrganization
    req.extra.entities.user = user;

    return next(
      UsersResponsesFactories.singleUserInfoRetrievedRes({
        user: userUtils.sanitizeUser({user: user}),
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
      optionsInclude: [
        'password',
        'organizations',
        'secretKeys.auth',
        'secretKeys.otp',
        'OTPs.email',
        'OTPs.phone',
      ],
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

    if (!inputData.emailOtp || !inputData.phoneOtp) {
      const {
        plainOtpForEmail,
        otpJwtTokenForEmail,
        plainOtpForPhone,
        otpJwtTokenForPhone,
        dbSecretKey,
      } = await otpUtils.createOTPs({
        neededOTPs: {
          email: true,
          phone: true,
        },
      });

      userToLogin.OTPs = {
        ...userToLogin.OTPs,
        email: otpJwtTokenForEmail,
        phone: otpJwtTokenForPhone,
      };

      userToLogin.secretKeys = {
        ...userToLogin.secretKeys,
        auth:
          userToLogin.secretKeys?.auth ??
          generateRandomString({
            length: secretKeyLength,
          }),
        otp: dbSecretKey,
      };

      await userToLogin.save();

      await actions.users.sendOtp.multiple({
        user: userToLogin,
        OTPs: {email: plainOtpForEmail, phone: plainOtpForPhone},
      });

      const {token} = otpUtils.generateOtpJwtToken({
        payload: {
          _id: userToLogin._id,
          isOtpForEmail: true,
          isOtpForPhone: true,
        },
        isRegenerateAllowTimeNeeded: true,
      });

      return next(
        UsersResponsesFactories.otpRequired({
          token,
          OTPsRequired: {
            email: true,
            phone: true,
          },
        })
      );
    }

    if (!inputData.token) throw UsersErrorsFactories.otpInvalidOrExpiredErr();

    const decodedInputToken = jwtUtils.verifyToken({
      token: inputData.token,
    });

    if (!decodedInputToken) throw UsersErrorsFactories.otpInvalidOrExpiredErr();

    const {
      error: OTPsVerificationErr,
      isOTPsInvalidOrExpired,
      isOTPsVerified,
    } = await otpUtils.verifyOTPs({
      OTPs: userToLogin.OTPs,
      secretKeys: userToLogin.secretKeys,
      neededVerificationForOTPs: {
        email: true,
        phone: true,
      },
      inputData,
    });

    if (OTPsVerificationErr) throw OTPsVerificationErr;

    if (isOTPsInvalidOrExpired || !isOTPsVerified)
      return next(UsersErrorsFactories.otpInvalidOrExpiredErr());

    userToLogin.OTPs = undefined;

    userToLogin.secretKeys = {
      ...userToLogin.secretKeys,
      auth:
        userToLogin.secretKeys?.auth ??
        generateRandomString({length: secretKeyLength}),
      otp: undefined,
    };

    await userToLogin.save();

    req.extra.entities.user = {
      ...userToLogin.toObject(), // Convert Mongoose document to plain object instead of converting later in refresh token middleware
      password: undefined,
    };

    return next(
      UsersResponsesFactories.userLoggedInSuccessfully({
        user: userUtils.sanitizeUser({user: userToLogin}),
      })
    );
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
      options: {
        fieldsInclusion: {
          include: ['secretKeys.otp', 'secretKeys.auth'],
        },
      },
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

    retrievedUser.secretKeys = {
      ...retrievedUser.secretKeys,
      otp: dbSecretKey,
    };

    retrievedUser.OTPs = {
      ...retrievedUser.OTPs,
      email: otpJwtTokenForEmail,
      phone: otpJwtTokenForPhone,
    };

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

    return next(
      UsersResponsesFactories.otpResentSuccessfully({
        token,
      })
    );
  }

  static async forgetPassword(req, res, next) {
    const {success, user, error} = await UsersServices.getUserByEmail({
      email: req.body.email,
    })({req});

    if (!success) throw error;

    if (!user)
      return next(
        UsersResponsesFactories.resetPasswordLinkGeneratedSuccessfully()
      );

    const resetToken = user.generateToken({type: TOKEN_TYPES.loginReset.value});
    await user.save();

    await actions.users.resetPassword({
      user,
      resetToken,
      locale: getLocaleFromCookie({req}),
    });

    next(UsersResponsesFactories.resetPasswordLinkGeneratedSuccessfully());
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

    next(UsersResponsesFactories.passwordResetSuccessfully());
  }

  static async logout(req, res, next) {
    const BASE_URL = config.get('frontendURL');
    const cookieDomain = getCookieDomain({url: BASE_URL});
    const cookieName = getTokenHeaderName();

    res.clearCookie(cookieName, {
      path: '/',
      ...(isEnvProd && {domain: cookieDomain}),
    });

    next(UsersResponsesFactories.logoutSuccessfully());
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
      return next(UsersResponsesFactories.userVerifiedSuccessfully());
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

    next(UsersResponsesFactories.resendVerificationEmail());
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
      next(
        GeneralResponsesFactories.dataDeletedSuccessfully({
          data: doc,
          key: 'user',
        })
      );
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

    next(UsersResponsesFactories.languageUpdatedSuccessfully());
  }
};
