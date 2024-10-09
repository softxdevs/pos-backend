const {GeneralErrorsFactory} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.attachObjectWithRequest =
  ({model, query = {}}) =>
  async (req, _, next) => {
    const {success, response, error} = await asyncTryCatch(
      async () => await model.findOne(query)
    );

    if (error) {
      return next(
        GeneralErrorsFactory.badRequestErr({
          customMessage: 'An error occurred while processing your request',
        })
      );
    }

    req.preparedObj = response;
    next();
  };
