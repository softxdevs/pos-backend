const config = require('config');

const {AppError} = require('../factories');
const {jwtUtils} = require('../utils');
const {generalConstant} = require('../constants');
const {getUrlWithoutProtocol} = require('../utils/getCookieDomain');

module.exports = (data, req, res, next) => {
  if (data instanceof AppError) return next(data);

  const jwtData = req.jwtToken;

  // If there is no jwt token and is not login requested
  if (!jwtData && !data.body.isLoginRequest) return next(data);

  // Prepare the jwt token
  const payload = {
    user: jwtData ? jwtData.user : data.body.user,
  };
  const token = jwtUtils.generateToken({payload});
  const BASE_URL = config.get('frontendURL');
  const {response: cookieDomain} = getUrlWithoutProtocol(BASE_URL);
  // Setting cookies
  const cookiesOpts = {
    httpOnly: true,
    secure: true,
    sameSite: 'None',
    maxAge: generalConstant.cookieExpirationTime,
    domain: cookieDomain,
  };
  res.cookie(config.get('tokenVariable'), token, cookiesOpts);

  delete data.body.isLoginRequest; // This is only used for creating jwt, no need to send it to the client

  return next(data);
};
