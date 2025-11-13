const {finalizeResponse} = require('../utils/expressUtils');

module.exports = (req, res, next) => {
  try {
    return finalizeResponse({req, res});
  } catch (error) {
    next(error);
  }
};
