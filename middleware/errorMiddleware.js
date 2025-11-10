const logger = require('./loggerMiddleware');

const {GeneralErrorsFactories} = require('../factories');
const {finalizeResponse} = require('../utils/expressUtils');
const {checkErrorType} = require('../utils/general');

module.exports = (error, req, res, next) => {
  const {isAppError, isError} = checkErrorType({error});

  logger.error(error);

  if (isError && !isAppError) error = GeneralErrorsFactories.internalErr();

  error.statusCode = error.statusCode || 500;
  error.status = error.status ?? 'error';

  error.message =
    error.statusCode === 500 ? 'Something went wrong' : error.message;

  const errData = {
    statusCode: error.statusCode,
    message: error.message,
    ...(error.body && {body: error.body}),
    error: error.internalErr?.type ? error.internalErr : undefined,
  };

  return finalizeResponse({data: errData, res});
};
