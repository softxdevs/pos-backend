const {MongosFactory} = require('../factories');
const {PermissionsModel} = require('../models');

module.exports = class PermissionsServices {
  static async updatePermissions({entityToUpdate, session, options, _id, obj}) {
    const updateData = Object.entries(obj).reduce((acc, [level, id]) => {
      acc[`levels.${entityToUpdate}.${level}`] = id;

      return acc;
    }, {});

    const {success, docs, error} = await MongosFactory.findByIdAndUpdate({
      model: PermissionsModel,
      options,
      session,
      _id,
      data: {
        $addToSet: updateData,
      },
    });

    return {success, docs, error};
  }
};
