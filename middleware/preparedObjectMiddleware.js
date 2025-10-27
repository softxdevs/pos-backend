const {GeneralErrorsFactories} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.setPreparedObject =
  ({model, _id, key}) =>
  async (req, _, next) => {
    const {response, error} = await asyncTryCatch({
      fn: async () => await model.findOne({_id}),
    });

    if (error) {
      return next(GeneralErrorsFactories.badRequestErr());
    }

    if (!response) {
      return next(GeneralErrorsFactories.notFoundErr());
    }

    req.preparedObj = {
      [key]: response,
    };
    next();
  };
