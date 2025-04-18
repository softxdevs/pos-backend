const {AuthErrors} = require('../factories');

module.exports =
  ({action}) =>
  (req, _, next) => {
    const userRole = req.jwtToken.user.current.role;

    const isAccessAllowed = action.includes(userRole);

    if (!isAccessAllowed) return next(AuthErrors.unauthorized());

    next();
  };
