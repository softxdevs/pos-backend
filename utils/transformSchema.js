const {GeneralEntityFactory} = require('../factories');

module.exports.transformSchema = (_, doc, options = {}) => {
  const extraFieldsToOmit = options.extraFieldsToOmit || [];
  const omittedFieldsToInclude = options.omittedFieldsToInclude || [];

  return GeneralEntityFactory.cleanMongooseData({
    data: doc,
    extraFieldsToOmit,
    omittedFieldsToInclude,
  });
};
