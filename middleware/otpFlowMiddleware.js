const {secretKeyLength} = require('../constants/generalConstant');
const {UsersResponsesFactories, UsersErrorsFactories} = require('../factories');
const UsersServices = require('../services/usersServices');

const {
  otpUtils,
  generateRandomString,
  jwtUtils,
  checkErrorType,
} = require('../utils');
const actions = require('../utils/actions');

module.exports = async (req, res, next) => {
  try {
    const data = req?.extra?.appResponse;

    if (data) {
      const {isAppError, isError} = checkErrorType({error: data});

      if (isError || isAppError) return next();
    }

    const inputData = req.body;

    const {
      success: isSuccessful,
      user: retrievedUser,
      error,
    } = await UsersServices.getUserByEmail({
      email: inputData.email,
      optionsInclude: [
        'organizations',
        'secretKeys.auth',
        'secretKeys.otp',
        'OTPs.email',
        'OTPs.phone',
      ],
    })({req});

    if (!isSuccessful) throw error;

    if (!retrievedUser) throw UsersErrorsFactories.userNotFoundErr();

    // Require both OTPs together; if either is missing, regenerate both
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
      retrievedUser.OTPs = {
        ...retrievedUser.OTPs,
        email: otpJwtTokenForEmail,
        phone: otpJwtTokenForPhone,
      };
      retrievedUser.secretKeys = {
        ...retrievedUser.secretKeys,
        auth:
          retrievedUser.secretKeys?.auth ??
          generateRandomString({
            length: secretKeyLength,
          }),
        otp: dbSecretKey,
      };

      await retrievedUser.save();

      await actions.users.sendOtp.multiple({
        user: {
          ...(retrievedUser.toObject
            ? retrievedUser.toObject()
            : retrievedUser),
          email: inputData?.email ?? retrievedUser.email,
          phoneNo: inputData?.phoneNo ?? retrievedUser.phoneNo,
        },
        OTPs: {email: plainOtpForEmail, phone: plainOtpForPhone},
      });

      const {token} = otpUtils.generateOtpJwtToken({
        payload: {
          _id: retrievedUser._id,
          isOtpForEmail: true,
          isOtpForPhone: true,
        },
        isRegenerateAllowTimeNeeded: true,
      });

      req.extra.entities.user = undefined;

      req.extra.appResponse = UsersResponsesFactories.otpRequired({
        token,
        OTPsRequired: {
          email: true,
          phone: true,
        },
      });

      return next();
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
      OTPs: retrievedUser.OTPs,
      secretKeys: retrievedUser.secretKeys,
      neededVerificationForOTPs: {
        email: true,
        phone: true,
      },
      inputData,
    });

    if (OTPsVerificationErr) throw OTPsVerificationErr;

    if (isOTPsInvalidOrExpired || !isOTPsVerified)
      throw UsersErrorsFactories.otpInvalidOrExpiredErr();

    retrievedUser.OTPs = undefined;

    retrievedUser.secretKeys = {
      ...retrievedUser.secretKeys,
      auth:
        retrievedUser.secretKeys?.auth ??
        generateRandomString({length: secretKeyLength}),
      otp: undefined,
    };

    await retrievedUser.save();

    req.extra.entities.user = retrievedUser;

    next();
  } catch (err) {
    req.extra.appResponse = err;
    next();
  }
};
