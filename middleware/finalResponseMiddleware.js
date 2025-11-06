const {finalizeResponse} = require('../utils/middlewareUtils');

module.exports = (req, res, next) => {
  const data = req.extra.appResponse;

  return finalizeResponse({data, res});
};
