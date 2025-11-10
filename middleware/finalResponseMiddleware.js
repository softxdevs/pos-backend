const {finalizeResponse} = require('../utils/expressUtils');

module.exports = (req, res, next) => {
  const data = req.extra.appResponse;

  return finalizeResponse({data, res});
};
