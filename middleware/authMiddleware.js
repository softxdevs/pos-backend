const {GeneralErrorsFactories} = require('../factories');
const UsersServices = require('../services/usersServices');
const {getTokenHeaderName} = require('../utils/getTokenHeaderUtils');
const jwtUtils = require('../utils/jwtUtils');

module.exports = async (req, res, next) => {
  const cookie = req.cookies[getTokenHeaderName()];
  const decodedToken = jwtUtils.decodeToken({token: cookie});

  let dbSecretKey;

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

  const token = jwtUtils.verifyToken({token: cookie, dbSecretKey});

  if (token) {
    req.extra.jwtToken = token;
    next();
  } else {
    next(GeneralErrorsFactories.invalidTokenErr());
  }
};
