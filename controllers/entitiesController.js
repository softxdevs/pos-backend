const mongoose = require('mongoose');
const {GeneralServices, EntitiesServices} = require('../services');
const {GeneralResponsesFactory} = require('../factories');
const EntitiesModel = require('../models/EntitiesModel');
const {PermissionsModel} = require('../models');
const {SYSTEM_ROLES} = require('../constants/usersConstants');
const {createOptions} = require('../utils');

const checkIsRoleAdmin = ({role}) => role === SYSTEM_ROLES.admin.value;

module.exports = class EntitiesController {
  static async create(req, res, next) {
    const {user} = req.jwtToken;
    const {permissions, role, organizationId} = user.currentActiveOrganization;

    const isAdmin = checkIsRoleAdmin({role});

    // No transaction needed for admin (single write)
    const session = isAdmin ? null : await mongoose.startSession();
    if (session) session.startTransaction();

    try {
      const {doc: entity, error} = await GeneralServices.create({
        model: EntitiesModel,
        data: {
          title: req.body.title,
          userId: user._id,
          organizationId,
        },
        session,
      });
      if (error) throw error;

      if (!isAdmin) {
        // if not admin, we need to update permissions because we are using custom permissions for non admins and admins has all permissions
        const {error: permissionUpdateError} =
          await GeneralServices.findByIdAndUpdate({
            _id: permissions,
            data: {
              $addToSet: {
                'levels.entities.view': entity._id,
                'levels.entities.update': entity._id,
                'levels.entities.remove': entity._id,
              },
            },
            model: PermissionsModel,
            session,
          });

        if (permissionUpdateError) throw permissionUpdateError;
        await session.commitTransaction();
      }

      next(
        GeneralResponsesFactory.dataSavedSuccessfully({
          data: entity,
          key: 'entity',
        })
      );
    } catch (error) {
      if (session) await session.abortTransaction();
      throw error;
    } finally {
      if (session) session.endSession();
    }
  }

  static async getAllEntities(req, res, next) {
    const {success, docs, error} = await EntitiesServices.getAllEntities({
      model: EntitiesModel,
      options: createOptions({extraQuery: req.extraQuery}),
    });

    if (!success) throw error;
    if (docs) {
      next(
        GeneralResponsesFactory.dataRetrievedSuccessfully({
          data: docs,
          key: 'entities',
        })
      );
    } else {
      next(GeneralResponsesFactory.notFoundErr());
    }
  }
};
