module.exports.attachObjectWithRequest =
  ({model, query = {}}) =>
  async (req, _, next) => {
    req.preparedObj = await model.findOne(query);
    next();
  };
