const config = require('config');

const {AppError} = require('../factories');
const {jwtUtils} = require('../utils');
const {generalConstant} = require('../constants');
const {getCookieDomain} = require('../utils/urlUtils');

module.exports = (data, req, res, next) => {
  const isError = data instanceof Error || data instanceof AppError;
  if (isError) return next(data);

  const jwtData = req.jwtToken;

  // If there is no jwt token and is not login requested
  if (!jwtData && !data.body.isLoginRequest) return next(data);

  // Prepare the jwt token
  const payload = {
    user: jwtData ? jwtData.user : data.body.user,
  };
  const token = jwtUtils.generateToken({payload});
  const BASE_URL = config.get('frontendURL');
  const cookieDomain = getCookieDomain(BASE_URL);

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
