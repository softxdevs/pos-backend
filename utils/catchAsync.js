// eslint-disable-next-line local-rules/enforce-single-object-param
module.exports = (fn) => async (req, res, next) => {
  try {
    const appResponse = await fn(req, res, next);

    req.extra.appResponse = appResponse;
    next();
  } catch (error) {
    next(error);
  }
};
