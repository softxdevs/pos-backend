// eslint-disable-next-line local-rules/enforce-single-object-param
module.exports = (fn) => async (req, res, next) => {
  try {
    const appResponse = await fn(req, res, next);

    if (appResponse) req.extra.appResponse = appResponse;

    req.extra.flags.isRequestFullFilled = true;

    next();
  } catch (error) {
    return next(error);
  }
};
