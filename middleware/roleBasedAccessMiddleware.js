const {usersConstants} = require('../constants');
const {AuthErrors} = require('../factories');

module.exports =
  ({targetRole, requestedAccess}) =>
  (req, _, next) => {
    const userRole = req.jwtToken.user.role;

    const userPermissions = usersConstants.ROLES[userRole].accessLevels;

    const isAccessAllowed = Boolean(
      userPermissions[targetRole]?.includes(requestedAccess)
    );

    if (!isAccessAllowed) return next(AuthErrors.unauthorized());

    next();
  };
