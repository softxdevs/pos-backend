const config = require('config');

const {hashString, compareHashedString} = require('./bcryptUtils');
const {getCurrentTimeInSeconds} = require('./dateUtils');
const {generateRandomString} = require('./general');
const {generateToken, verifyToken} = require('./jwtUtils');
const {asyncTryCatch} = require('./tryCatchUtils');
const generalConstant = require('../constants/generalConstant');
const {secretKeyLength} = require('../constants/generalConstant');

module.exports.generateOtpJwtToken = ({
  payload,
  isRegenerateAllowTimeNeeded,
  isRandomSecretKeyNeeded = false,
  tokenSecret = null,
}) => {
  const preparedPayload = {
    ...payload,
    ...(isRegenerateAllowTimeNeeded && {
      otpRegenerateAllowedAfter: Math.round(
        getCurrentTimeInSeconds() +
          generalConstant.OTP_REGENERATE_TIME_IN_SECONDS
      ),
    }),
  };

  return generateToken({
    payload: preparedPayload,
    expiry: generalConstant.OTP_EXPIRE_TIME_IN_SECONDS,
    isRandomSecretKeyNeeded,
    tokenSecret,
  });
};

module.exports.generateOtp = async () => {
  let generatedOtp;

  if (config.get('env') === config.get('envVariables.prod'))
    generatedOtp = generateRandomString();
  else generatedOtp = config.get('defaultDevOtp');

  const hashedOtp = await hashString({
    string: generatedOtp,
  });

  return {
    plainOtp: generatedOtp,
    hashedOtp,
  };
};

exports.verifyOtp = async ({inputOtp, hashedOtp}) => {
  const {success, response, error} = await asyncTryCatch({
    fn: async () =>
      await compareHashedString({
        simpleString: inputOtp,
        hashedString: hashedOtp,
      }),
  });

  return {success, isOtpVerified: response, error};
};

exports.createOTPs = async ({neededOTPs}) => {
  const finalResponse = {
    plainOtpForEmail: null,
    otpJwtTokenForEmail: null,
    plainOtpForPhone: null,
    otpJwtTokenForPhone: null,
  };

  const generatedDbOTPSecretKey = generateRandomString({
    length: secretKeyLength,
  });

  if (neededOTPs?.email) {
    const {plainOtp, hashedOtp} = await this.generateOtp();

    const {token} = generateToken({
      payload: {otp: hashedOtp},
      expiry: generalConstant.OTP_EXPIRE_TIME_IN_SECONDS,
      tokenSecret: generatedDbOTPSecretKey,
    });

    finalResponse.plainOtpForEmail = plainOtp;
    finalResponse.otpJwtTokenForEmail = token;
  }

  if (neededOTPs?.phone) {
    const {plainOtp, hashedOtp} = await this.generateOtp();

    const {token} = generateToken({
      payload: {otp: hashedOtp},
      expiry: generalConstant.OTP_EXPIRE_TIME_IN_SECONDS,
      tokenSecret: generatedDbOTPSecretKey,
    });

    finalResponse.plainOtpForPhone = plainOtp;
    finalResponse.otpJwtTokenForPhone = token;
  }

  return {...finalResponse, dbSecretKey: generatedDbOTPSecretKey};
};

exports.verifyOTPs = async ({
  OTPs,
  secretKeys,
  neededVerificationForOTPs,
  inputData,
}) => {
  const finalResponse = {
    isOTPsInvalidOrExpired: false,
    isOTPsVerified: false,
    error: null,
  };
  if (neededVerificationForOTPs?.email) {
    if (!OTPs?.email) return {...finalResponse, isOTPsInvalidOrExpired: true};

    const verifiedToken = verifyToken({
      token: OTPs.email,
      dbSecretKey: secretKeys?.otp,
    });

    if (!verifiedToken) return {...finalResponse, isOTPsInvalidOrExpired: true};

    const {
      success,
      isOtpVerified,
      error: verificationError,
    } = await this.verifyOtp({
      inputOtp: inputData.emailOtp,
      hashedOtp: verifiedToken.otp,
    });

    if (!success) return {...finalResponse, error: verificationError};

    if (!isOtpVerified) return {...finalResponse, isOTPsInvalidOrExpired: true};
  }
  if (neededVerificationForOTPs?.phone) {
    if (!OTPs?.phone) return {...finalResponse, isOTPsInvalidOrExpired: true};

    const verifiedToken = verifyToken({
      token: OTPs.phone,
      dbSecretKey: secretKeys?.otp,
    });

    if (!verifiedToken) return {...finalResponse, isOTPsInvalidOrExpired: true};

    const {
      success,
      isOtpVerified,
      error: verificationError,
    } = await this.verifyOtp({
      inputOtp: inputData.phoneOtp,
      hashedOtp: verifiedToken.otp,
    });

    if (!success) return {...finalResponse, error: verificationError};

    if (!isOtpVerified) return {...finalResponse, isOTPsInvalidOrExpired: true};
  }

  return {
    ...finalResponse,
    isOTPsVerified: true,
  };
};
