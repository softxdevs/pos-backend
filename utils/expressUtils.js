module.exports.finalizeResponse = ({req, res}) => {
  const header = {
    'Content-Type': 'application/json',
  };

  const data = req?.extra?.appResponse || req?.extra?.errResponse;

  return res.status(data.statusCode).set(header).json(data);
};

/* eslint-disable local-rules/enforce-single-object-param */
module.exports.dynamicRoutesMiddlewareChecker =
  (fn) => async (req, _, next) => {
    try {
      const params = req.params || {};
      let dynamicRoute = req.path;
      Object.keys(params).forEach((key) => {
        dynamicRoute = dynamicRoute.replace(params[key], `:${key}`);
        req.params[key] = String(params[key]);
      });

      if (dynamicRoute === req.path) {
        return fn();
      } else {
        next();
      }
    } catch (error) {
      next(error);
    }
  };
