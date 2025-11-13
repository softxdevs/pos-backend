const {GeneralErrorsFactories} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.setPreparedObject =
  ({model, _id, key}) =>
  async (req, _, next) => {
    try {
      const {response, error} = await asyncTryCatch({
        fn: async () => await model.findOne({_id}),
      });

      if (error) throw GeneralErrorsFactories.badRequestErr();

      if (!response) throw GeneralErrorsFactories.notFoundErr();

      req.preparedObj = {
        [key]: response,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
