const {GeneralEntityFactory} = require('../factories/entities');

module.exports.transformSchema = (_, doc, options = {}) => {
  const extraFieldsToOmit = options.extraFieldsToOmit || [];
  const omittedFieldsToInclude = options.omittedFieldsToInclude || [];

  try {
    return GeneralEntityFactory.cleanMongooseData({
      data: doc,
      extraFieldsToOmit,
      omittedFieldsToInclude,
    });
  } catch (error) {
    return doc;
  }
};

module.exports.transformData = ({doc, options}) => {
  if (
    options?.omittedFieldsToInclude?.length ||
    options?.extraFieldsToOmit?.length
  ) {
    if (Array.isArray(doc)) {
      return doc.map((doc) => doc.toObject(options));
    } else {
      return doc.toObject(options);
    }
  }
  return doc;
};
