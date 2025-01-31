const {generalErrorTypes} = require('../../constants/responses/errors/general');
const AppError = require('./AppError');

module.exports = class GeneralErrorsFactory {
  static invalidTokenErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'invalid token',
      error: {type: generalErrorTypes.invalidToken.value},
      statusCode: 400,
    });
  }

  static badRequestErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'bad request',
      error: {type: generalErrorTypes.badRequest.value},
      statusCode: 400,
    });
  }
  static notFoundErr({customMessage} = {}) {
    return new AppError({
      message: customMessage || 'not found',
      error: {type: generalErrorTypes.notFound.value},
      statusCode: 404,
    });
  }

  static internalErr({customMessage, statusCode} = {}) {
    return new AppError({
      message: customMessage || 'Something went wrong',
      statusCode: statusCode || 500,
      error: {type: generalErrorTypes.internalError.value},
    });
  }

  static missingObjectId() {
    return new AppError({
      message: 'ID missing. Please provide and id',
      error: {type: generalErrorTypes.missingObjectId.value},
      statusCode: 400,
    });
  }

  static invalidObjectId() {
    return new AppError({
      message: 'ID invalid. Please provide a valid ID',
      error: {type: generalErrorTypes.invalidObjectId.value},
      statusCode: 400,
    });
  }

  static tooManyRequestsErr() {
    return new AppError({
      message: 'Too many requests. You are temporarily blocked.',
      error: {type: generalErrorTypes.temporarilyBlocked.value},
      statusCode: 500,
    });
  }

  static fileTypeNotAllowedErr({allowedTypes}) {
    return new AppError({
      message: `Please upload only files of type: ${allowedTypes}`,
      statusCode: 400,
      error: {type: generalErrorTypes.fileTypeNotAllowed.value},
    });
  }
  static fileNotFoundErr() {
    return new AppError({
      message: `No file was uploaded. Please upload a file.`,
      statusCode: 400,
      error: {type: generalErrorTypes.fileNotFound.value},
    });
  }
};
