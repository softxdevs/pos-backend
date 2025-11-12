const config = require('config');

const logger = require('./loggerMiddleware');

const {GENERAL_ERROR_TYPES} = require('../constants/responses/errors/general');
const {GeneralErrorsFactories} = require('../factories');
const {finalizeResponse} = require('../utils/expressUtils');
const {checkErrorType, isEnvProd} = require('../utils/general');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const {getCookieDomain} = require('../utils/urlUtils');

module.exports = (error, req, res, next) => {
  const BASE_URL = config.get('frontendURL');

  //Special Case: Otp flow middleware add that flag to skip further processing if it's an OTP required response
  if (req.extra.flags?.isOtpResponse) {
    req.extra.appResponse = error;

    return finalizeResponse({req, res});
  }

  const {isAppError} = checkErrorType({error});

  logger.error(error);

  if (!isAppError) error = GeneralErrorsFactories.internalErr();

  const cookieDomain = getCookieDomain({url: BASE_URL});

  if (error.internalErr?.type === GENERAL_ERROR_TYPES.invalidToken.value) {
    res.clearCookie(getTokenHeaderName(), {
      httpOnly: true,
      secure: true,
      sameSite: 'None',
      ...(isEnvProd && {domain: cookieDomain}),
    });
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
