const {accessConstants, usersConstants} = require('../constants');
const {MongosFactory} = require('../factories');
const {PermissionsModel} = require('../models');

module.exports = class PermissionsServices {
  static async updatePermissions({
    _id,
    entityToUpdate,
    updatedValues,
    options,
    session,
    extra,
  }) {
    const updateData = Object.entries(updatedValues).reduce(
      (acc, [level, value]) => {
        acc[`levels.${entityToUpdate}.${level}`] = value;

        return acc;
      },
      {}
    );

    const {success, docs, error} = await MongosFactory.findByIdAndUpdate({
      model: PermissionsModel,
      options,
      session,
      _id,
      data: {
        $addToSet: updateData,
      },
    })({extra});

    return {success, docs, error};
  }

  static async createInitialPermissions({
    userId,
    organizationId,
    role,
    session,
    extra,
  }) {
    const {doc, success, error} = await MongosFactory.create({
      model: PermissionsModel,
      data: {
        userId,
        organizationId,
        levels: {
          users: {
            view: [accessConstants.ACCESS_LEVELS.all],
            update: [accessConstants.ACCESS_LEVELS.all],
          },
          ...(role !== usersConstants.SYSTEM_ROLES.employee.value && {
            entities: {
              view: [accessConstants.ACCESS_LEVELS.all],
              update: [accessConstants.ACCESS_LEVELS.all],
              remove: [accessConstants.ACCESS_LEVELS.all],
            },
          }),
        },
      },
      session,
    })({extra});

    return {success, doc, error};
  }
};
