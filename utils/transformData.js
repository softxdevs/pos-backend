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
