const {aclConstants} = require('../constants/usersConstants');
const {AuthErrors} = require('../factories');

module.exports =
  ({resource, action}) =>
  (req, _, next) => {
    const userRole = req.jwtToken.user.role;

    const isAccessAllowed = aclConstants[resource][action].includes(userRole);

    if (!isAccessAllowed) return next(AuthErrors.unauthorized());

    next();
  };
