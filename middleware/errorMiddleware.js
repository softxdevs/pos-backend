const logger = require('./loggerMiddleware');

const {GENERAL_ERROR_TYPES} = require('../constants/responses/errors/general');
const {GeneralErrorsFactories} = require('../factories');
const {finalizeResponse} = require('../utils/expressUtils');
const {checkErrorType} = require('../utils/general');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');

module.exports = (error, req, res, next) => {
  //Special Case: Otp flow middleware add that flag to skip further processing if it's an OTP required response
  if (req.extra.flags?.isOtpResponse) {
    req.extra.appResponse = error;

    return finalizeResponse({req, res});
  }

  const {isAppError} = checkErrorType({error});

  logger.error(error);

  if (!isAppError) error = GeneralErrorsFactories.internalErr();

  if (error.internalErr?.type === GENERAL_ERROR_TYPES.invalidToken.value) {
    res.clearCookie(getTokenHeaderName());
  }

  error.statusCode = error.statusCode || 500;
  error.status = error.status ?? 'error';

  error.message =
    error.statusCode === 500 ? 'Something went wrong' : error.message;

  const errData = {
    statusCode: error.statusCode,
    message: error.message,
    error: error.internalErr?.type ? error.internalErr : undefined,
  };

  req.extra.errResponse = errData;

  return finalizeResponse({req, res});
};
