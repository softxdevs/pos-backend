const {secretKeyLength} = require('../constants/generalConstant');
const {UsersErrorsFactories, UsersResponsesFactories} = require('../factories');
const {UsersModel} = require('../models');
const GeneralServices = require('../services/generalServices');

const {otpUtils, generateRandomString, jwtUtils} = require('../utils');
const actions = require('../utils/actions');

module.exports = async (req, res, next) => {
  try {
    const user = req.extra.entities.user;

    if (!user) throw UsersErrorsFactories.userNotFoundErr();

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

      const dataToUpdate = {
        OTPs: {
          ...user.OTPs,
          email: otpJwtTokenForEmail,
          phone: otpJwtTokenForPhone,
        },
        secretKeys: {
          ...user.secretKeys,
          auth:
            user.secretKeys?.auth ??
            generateRandomString({
              length: secretKeyLength,
            }),
          otp: dbSecretKey,
        },
      };

      const {error: updatingUserErr} = await GeneralServices.findByIdAndUpdate({
        model: UsersModel,
        _id: user._id,
        data: dataToUpdate,
        options: {
          fieldsInclusion: {
            include: [
              'secretKeys.auth',
              'secretKeys.otp',
              'OTPs.email',
              'OTPs.phone',
              'organizations',
            ],
          },
        },
      })({req});

      if (updatingUserErr) throw updatingUserErr;

      await actions.users.sendOtp.multiple({
        user: {
          ...(user.toObject ? user.toObject() : user),
          email: inputData?.email ?? user.email,
          phoneNo: inputData?.phoneNo ?? user.phoneNo,
        },
        OTPs: {email: plainOtpForEmail, phone: plainOtpForPhone},
      });

      const {token} = otpUtils.generateOtpJwtToken({
        payload: {
          _id: user._id,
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
      OTPs: user.OTPs,
      secretKeys: user.secretKeys,
      neededVerificationForOTPs: {
        email: true,
        phone: true,
      },
      inputData,
    });

    if (OTPsVerificationErr) throw OTPsVerificationErr;

    if (isOTPsInvalidOrExpired || !isOTPsVerified)
      throw UsersErrorsFactories.otpInvalidOrExpiredErr();

    const dataToUpdate = {
      $unset: {
        OTPs: '',
      },
      secretKeys: {
        ...user.secretKeys,
        auth:
          user.secretKeys?.auth ??
          generateRandomString({length: secretKeyLength}),
        otp: undefined,
      },
    };

    const {error: updatingUserErr, doc: updatedUser} =
      await GeneralServices.findByIdAndUpdate({
        model: UsersModel,
        _id: user._id,
        data: dataToUpdate,
        options: {
          fieldsInclusion: {
            include: [
              'secretKeys.auth',
              'secretKeys.otp',
              'OTPs.email',
              'OTPs.phone',
              'organizations',
            ],
          },
        },
      })({req});

    if (updatingUserErr) throw updatingUserErr;

    req.extra.entities.user = updatedUser;

    next();
  } catch (error) {
    if (req?.extra?.appResponse) req.extra.appResponse = undefined;

    req.extra.entities = {};

    next(error);
  }
};
