const {GeneralErrorsFactory} = require('../factories');
const logger = require('../middleware/loggerMiddleware');

module.exports = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    logger.error(error);
    next(GeneralErrorsFactory.internalErr({error}));
  }
};
