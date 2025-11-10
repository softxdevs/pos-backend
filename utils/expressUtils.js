module.exports.finalizeResponse = ({req, res}) => {
  const header = {
    'Content-Type': 'application/json',
  };

  const data = req?.extra?.appResponse || req?.extra?.errResponse;

  return res.status(data.statusCode).set(header).json(data);
};

module.exports.dynamicRoutesMiddlewareChecker =
  // eslint-disable-next-line local-rules/enforce-single-object-param
  (fn) => (req, res, next) => {
    if (req.route.path === req.path) fn(req, res, next);

    return next();
  };
