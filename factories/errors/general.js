const {generalErrorTypes} = require('../../constants/responses/errors/general');
const AppError = require('./AppError');

module.exports = class GeneralErrorsFactory {
  static invalidTokenErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'invalid token',
      err: {type: generalErrorTypes.invalidToken.value},
      statusCode: 400,
    });
  }

  static badRequestErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'bad request',
      err: {type: generalErrorTypes.badRequest.value},
      statusCode: 400,
    });
  }
  static notFoundErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'not found',
      err: {type: generalErrorTypes.notFound.value},
      statusCode: 404,
    });
  }

  static internalErr({customMessage, statusCode} = {}) {
    return new AppError({
      message: customMessage || 'Something went wrong',
      statusCode: statusCode || 500,
      err: {type: generalErrorTypes.internalError.value},
    });
  }

  static missingObjectId() {
    return new AppError({
      message: 'ID missing. Please provide and id',
      err: {type: generalErrorTypes.missingObjectId.value},
      statusCode: 400,
    });
  }

  static invalidObjectId() {
    return new AppError({
      message: 'ID invalid. Please provide a valid ID',
      err: {type: generalErrorTypes.invalidObjectId.value},
      statusCode: 400,
    });
  }
};
