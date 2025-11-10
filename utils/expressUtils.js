module.exports.finalizeResponse = ({data, res}) => {
  const header = {
    'Content-Type': 'application/json',
  };

  return res.status(data.statusCode).set(header).json(data);
};

module.exports.dynamicRoutesMiddlewareChecker =
  // eslint-disable-next-line local-rules/enforce-single-object-param
  (fn) => (req, res, next) => {
    if (req.route.path === req.path) fn(req, res, next);

    return next();
  };
