const omit = require('lodash/omit');

module.exports = class GeneralEntityFactory {
  static cleanMongooseData({
    data,
    extraFieldsToOmit = [],
    omittedFieldsToInclude = [],
  }) {
    let fieldsToOmit = [
      '_id',
      '__v',
      'password',
      'updatedAt',
      'createdAt',
      ...extraFieldsToOmit,
    ];

    fieldsToOmit = fieldsToOmit.filter(
      (field) => !omittedFieldsToInclude.includes(field)
    );
    const cleanObject = (obj) => ({
      id: obj?._id,
      ...omit(obj, fieldsToOmit),
    });

    return Array.isArray(data)
      ? data.map((item) => cleanObject(item))
      : cleanObject(data);
  }
};
