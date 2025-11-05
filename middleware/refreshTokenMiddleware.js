const config = require('config');

const {generalConstant} = require('../constants');
const {jwtUtils, checkErrorType, extraReqUtils} = require('../utils');
const {getPlatformsFlags} = require('../utils/extraReqUtils');
const {isEnvProd} = require('../utils/general');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const {getCookieDomain} = require('../utils/urlUtils');

const BASE_URL = config.get('frontendURL');

module.exports = (req, res, next) => {
  const data = req.extra.appResponse;

  const {isAppError, isError} = checkErrorType({error: data});

  if (isError || isAppError) return next();

  const {user, dbSecretKey} = extraReqUtils.extractReqData({req});

  if (!user) return next();

  const jwtTokenPayload = extraReqUtils.generateJWTTokenPayload({req});

  const {token} = jwtUtils.generateToken({
    payload: jwtTokenPayload,
    tokenSecret: dbSecretKey,
  });

  const {isWebsite} = getPlatformsFlags({flags: req.extra.flags});

  if (isWebsite) {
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
  } else {
    // For mobile, send the token in response body
    data.loginToken = token;
  }

  return next();
};
