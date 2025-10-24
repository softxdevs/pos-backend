const config = require('config');
const jwt = require('jsonwebtoken');

const {generalConstant} = require('../constants');
const {generateRandomString} = require('./general');
const {getTokenHeaderName} = require('./getTokenHeaderUtils');
const {secretKeyLength} = require('../constants/generalConstant');

module.exports.generateJwtSecretKey = ({additionalSecretKey = null} = {}) => {
  let secret = config.get('jwtPrivateKey');

  if (additionalSecretKey) secret = `${secret}-${additionalSecretKey}`;

  return secret;
};

module.exports.generateToken = ({
  payload,
  expiry,
  isRandomSecretKeyNeeded = false,
  tokenSecret = null,
}) => {
  let secretKey;

  if (isRandomSecretKeyNeeded && !tokenSecret)
    secretKey = generateRandomString({
      length: secretKeyLength,
    });
  else secretKey = tokenSecret;

  const secret = this.generateJwtSecretKey({additionalSecretKey: secretKey});

  const options = {expiresIn: expiry || generalConstant.tokenExpirationTime};

  const token = jwt.sign(payload, secret, options);

  return {token, secretKey};
};

module.exports.decodeToken = ({token}) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return false;
  }
};

module.exports.verifyToken = ({token, dbSecretKey = null}) => {
  try {
    const secret = this.generateJwtSecretKey({
      additionalSecretKey: dbSecretKey,
    });

    const decodedObj = jwt.verify(token, secret);

    return decodedObj;
  } catch (error) {
    return false;
  }
};

module.exports.getToken = ({cookieStr}) => {
  if (!cookieStr) return null;

  const cookies = cookieStr.split('; ').reduce((prev, current) => {
    const [name, ...value] = current.split('=');

    prev[name] = value.join('=');

    return prev;
  }, {});

  return cookies[getTokenHeaderName()];
};
