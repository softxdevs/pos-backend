const config = require('config');

const {generalConstant} = require('../constants');
const UsersServices = require('../services/usersServices');
const {jwtUtils, extraReqUtils} = require('../utils');
const {getPlatformsFlags} = require('../utils/extraReqUtils');
const {isEnvProd} = require('../utils/general');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const {getCookieDomain} = require('../utils/urlUtils');

const BASE_URL = config.get('frontendURL');

module.exports = async (req, res, next) => {
  try {
    if (req?.extra?.flags.isNeedsToFetchUserInRefreshTokenMiddleware) {
      const {
        success: isSuccessful,
        user: retrievedUser,
        error: gettingUserErr,
      } = await UsersServices.getUserById({
        _id: req?.extra?.entities?.user._id,
        options: {
          fieldsInclusion: {
            include: ['secretKeys.auth', 'organizations'],
          },
        },
      })({req});

      if (!isSuccessful) throw gettingUserErr;

      req.extra.entities.user = retrievedUser;
    }

    const data = req.extra.appResponse;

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

    next();
  } catch (error) {
    next(error);
  }
};
