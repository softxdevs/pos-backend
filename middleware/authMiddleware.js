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
        // Including all necessary fields such as secret keys and OTPs 'secretKeys.auth' is used for authentication (login), while 'OTPs' is used for OTP verification and related flows.
        fieldsInclusion: {
          include: [
            'secretKeys.auth',
            'secretKeys.otp',
            'OTPs.email',
            'OTPs.phone',
            'organizations',
          ],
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
