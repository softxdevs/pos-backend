module.exports.mergeAndDeduplicateFields = ({fields = [], scopedTo = []}) => {
  const mergedFields = [...fields, ...scopedTo];

  return [...new Set(mergedFields.filter(Boolean))]; // removes falsy values and duplicates
};
