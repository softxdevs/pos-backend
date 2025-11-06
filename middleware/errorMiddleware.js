const logger = require('./loggerMiddleware');

const {GeneralErrorsFactories} = require('../factories');
const {checkErrorType} = require('../utils/general');
const {finalizeResponse} = require('../utils/middlewareUtils');

module.exports = (err, req, res, next) => {
  const {isAppError, isError} = checkErrorType({error: err});

  logger.error(err);

  if (isError && !isAppError) err = GeneralErrorsFactories.internalErr();

  err.statusCode = err.statusCode || 500;
  err.status = err.status ?? 'error';

  err.message = err.statusCode === 500 ? 'Something went wrong' : err.message;

  const errData = {
    statusCode: err.statusCode,
    message: err.message,
    error: err.internalErr?.type ? err.internalErr : undefined,
  };

  return finalizeResponse({data: errData, res});
};
