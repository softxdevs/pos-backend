const config = require('config');

const {generalConstant} = require('../constants');
const {jwtUtils, checkErrorType, extraReqUtils} = require('../utils');
const {isEnvProd} = require('../utils/general');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const {getCookieDomain} = require('../utils/urlUtils');

module.exports = (data, req, res, next) => {
  const {isAppError, isError} = checkErrorType({error: data});

  if (isError || isAppError) return next(data);

  const {user, dbSecretKey} = extraReqUtils.extractReqData({req});

  if (!user) return next(data);

  const jwtTokenPayload = extraReqUtils.generateJWTTokenPayload({req});

  const {token} = jwtUtils.generateToken({
    payload: jwtTokenPayload,
    tokenSecret: dbSecretKey,
  });

  const BASE_URL = config.get('frontendURL');
  const cookieDomain = getCookieDomain({url: BASE_URL});

  // Setting cookies
  const cookiesOpts = {
    httpOnly: true,
    secure: true,
    sameSite: 'None',
    maxAge: generalConstant.cookieExpirationTime,
    ...(isEnvProd && {domain: cookieDomain}),
  };
  res.cookie(getTokenHeaderName(), token, cookiesOpts);

  return next(data);
};
