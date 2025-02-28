const {GeneralErrorsFactory} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports =
  ({validateFunction, reqProperty = 'body', options = {}}) =>
  async (req, res, next) => {
    const source = req[reqProperty];

    const context = {req, res, next, options};

    const {
      success,
      response: validationResult,
      error,
    } = await asyncTryCatch(() => validateFunction(source, context));

    if (!success) return res.status(500).send(error);

    if (validationResult?.errors) {
      return next(
        GeneralErrorsFactory.badRequestErr({
          customMessage: validationResult.errors,
        })
      );
    }

    next();
  };
