const {GeneralErrorsFactories} = require('../factories');
const UsersServices = require('../services/usersServices');
const {extractTokenFromReqBasedOnPlatform} = require('../utils/extraReqUtils');
const jwtUtils = require('../utils/jwtUtils');

module.exports = async (req, res, next) => {
  try {
    // 1. Extract token (header for mobile, cookie for web)
    const token = extractTokenFromReqBasedOnPlatform({req});
    if (!token) throw GeneralErrorsFactories.invalidTokenErr();

    // 2. Decode token to get user ID
    const decodedToken = jwtUtils.decodeToken({token});
    const userId = decodedToken?.user?._id;

    if (!userId) throw GeneralErrorsFactories.invalidTokenErr();

    // 3. Get user's secret key
    const {success, user, error} = await UsersServices.getUserById({
      _id: userId,
      options: {
        // secretKeys.auth is included as the user will be set in the entities and further used by the refresh token and needs the auth to refresh
        fieldsInclusion: {
          include: ['secretKeys.auth', 'organizations'],
        },
      },
    })({req});

    if (!success || !user) throw error;

    // 4. Verify token
    const verifiedToken = jwtUtils.verifyToken({
      token,
      dbSecretKey: user.secretKeys?.auth,
    });

    if (!verifiedToken) throw GeneralErrorsFactories.invalidTokenErr();

    // 5. Attach user + token to req
    req.extra.entities.user = user;
    req.extra.jwtToken = verifiedToken;

    next();
  } catch (error) {
    throw GeneralErrorsFactories.invalidTokenErr();
  }
};
