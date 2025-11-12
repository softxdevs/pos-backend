const {secretKeyLength} = require('../constants/generalConstant');
const {UsersErrorsFactories, UsersResponsesFactories} = require('../factories');
const UsersServices = require('../services/usersServices');

const {otpUtils, generateRandomString, jwtUtils} = require('../utils');
const actions = require('../utils/actions');

module.exports = async (req, res, next) => {
  try {
    const user = req.extra.entities.user;

    if (!user) throw UsersErrorsFactories.userNotFoundErr();

    const {
      success,
      user: retrievedUser,
      error,
    } = await UsersServices.getUserById({
      _id: user._id,
      options: {
        fieldsInclusion: {
          include: [
            'secretKeys.auth',
            'secretKeys.otp',
            'OTPs.email',
            'OTPs.phone',
          ],
        },
      },
    })({req});

    if (!success) throw error;

    const inputData = req.body;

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

      retrievedUser.OTPs.email = otpJwtTokenForEmail;
      retrievedUser.OTPs.phone = otpJwtTokenForPhone;

      retrievedUser.secretKeys.otp = dbSecretKey;

      await retrievedUser.save();

      await actions.users.sendOtp.multiple({
        user: {
          ...(retrievedUser.toObject
            ? retrievedUser.toObject()
            : retrievedUser),
          email: inputData.email ?? retrievedUser.email,
          phoneNo: inputData.phoneNo ?? retrievedUser.phoneNo,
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

      req.extra.flags.isOtpResponse = true;

      //Special Case: Send OTP required response as error to skip further processing and be handled by error middleware
      throw UsersResponsesFactories.otpRequired({
        token,
        OTPsRequired: {
          email: true,
          phone: true,
        },
      });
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

    retrievedUser.secretKeys.otp = undefined;

    if (!retrievedUser.secretKeys?.auth)
      retrievedUser.secretKeys.auth = generateRandomString({
        length: secretKeyLength,
      });

    await retrievedUser.save();

    req.extra.flags.isNeedsToFetchUserInRefreshTokenMiddleware = true;

    next();
  } catch (error) {
    if (req?.extra?.appResponse) req.extra.appResponse = undefined;

    req.extra.entities = {};

    next(error);
  }
};
