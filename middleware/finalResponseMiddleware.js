const {finalizeResponse} = require('../utils/expressUtils');

module.exports = (req, res, next) => {
  try {
    const data = req.extra.appResponse;

    return finalizeResponse({data, res});
  } catch (error) {
    next(error);
  }
};
