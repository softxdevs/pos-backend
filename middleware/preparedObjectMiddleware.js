const {GeneralErrorsFactory} = require('../factories');
const {asyncTryCatch} = require('../utils/tryCatchUtils');

module.exports.setPreparedObject =
  ({model, id, key}) =>
  async (req, _, next) => {
    const {success, response, error} = await asyncTryCatch(
      async () => await model.findOne({_id: id})
    );

    if (error) {
      return next(GeneralErrorsFactory.badRequestErr());
    }

    req.preparedObj = {
      [key]: response,
    };
    next();
  };
