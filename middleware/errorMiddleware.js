const logger = require('./loggerMiddleware');

const {GeneralErrorsFactories} = require('../factories');
const {checkErrorType} = require('../utils/general');

module.exports = (req, res, next) => {
  let data = req.extra.appResponse;

  const {isAppError, isError} = checkErrorType({error: data});

  if (!isAppError && !isError) return next();

  logger.error(data);

  if (isError && !isAppError) data = GeneralErrorsFactories.internalErr();

  data.statusCode = data.statusCode || 500;
  data.status = data.status ?? 'error';

  data.message =
    data.statusCode === 500 ? 'Something went wrong' : data.message;

  const errData = {
    statusCode: data.statusCode,
    message: data.message,
    error: data.internalErr?.type ? data.internalErr : undefined,
  };

  req.extra.appResponse = errData;

  return next();
};
