const {GeneralErrorsFactories} = require('../factories');
const UsersServices = require('../services/usersServices');
const {getPlatformsFlags} = require('../utils/extraReqUtils');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const jwtUtils = require('../utils/jwtUtils');

module.exports = async (req, res, next) => {
  let dbSecretKey;
  let token = null;

  const {isMobile} = getPlatformsFlags({flags: req.extra.flags});

  // if mobile platform then read token from Authorization header
  if (isMobile) {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer '))
      return next(GeneralErrorsFactories.invalidTokenErr());

    const tokenFromHeader = authHeader.split(' ')[1];

    if (!tokenFromHeader) return next(GeneralErrorsFactories.invalidTokenErr());

    token = tokenFromHeader;
  } else {
    // if platform is website then read token from cookies
    token = req.cookies[getTokenHeaderName()];
  }

  const decodedToken = jwtUtils.decodeToken({token});

  if (decodedToken?.user) {
    const {
      success: isSuccessful,
      user,
      error,
    } = await UsersServices.getUserById({
      _id: decodedToken?.user._id,
      options: {
        fieldsInclusion: {
          include: ['secretKeys.auth'],
        },
      },
    })({req});

    if (!isSuccessful) throw error;

    if (!user) return next(GeneralErrorsFactories.invalidTokenErr());

    dbSecretKey = user.secretKeys?.auth;

    req.extra.entities.user = user;
  }

  const verifiedToken = jwtUtils.verifyToken({token, dbSecretKey});

  if (verifiedToken) {
    req.extra.jwtToken = verifiedToken;
    next();
  } else {
    next(GeneralErrorsFactories.invalidTokenErr());
  }
};
