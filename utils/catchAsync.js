// eslint-disable-next-line local-rules/enforce-single-object-param
module.exports = (fn) => async (req, res, next) => {
  try {
    const appResponse = await fn(req, res, next);

    if (appResponse) req.extra.appResponse = appResponse;

    //Temporary flag to indicate that the request has been fully processed for skipping dynamic route checks
    req.extra.flags.isRequestFullFilled = true;

    next();
  } catch (error) {
    return next(error);
  }
};
