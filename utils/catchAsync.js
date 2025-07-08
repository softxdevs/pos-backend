const {GeneralErrorsFactory} = require('../factories');
const logger = require('../middleware/loggerMiddleware');

module.exports = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    logger.error(error);

    if (error.isKnown) next(error);
    else next(GeneralErrorsFactory.internalErr({error}));
  }
};
