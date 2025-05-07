const mongoose = require('mongoose');
const {GeneralServices} = require('../services');
const {GeneralResponsesFactory, GeneralErrorsFactory} = require('../factories');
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

  static async find(req, res, next) {
    const {organizationId} = req.jwtToken.user.currentActiveOrganization;

    const {docs} = await GeneralServices.find({
      model: EntitiesModel,
      query: {
        organizationId,
      },
      options: createOptions({extraQuery: req.extraQuery}),
    });

    next(
      GeneralResponsesFactory.dataRetrievedSuccessfully({
        data: docs,
        key: 'entities',
      })
    );
  }
  static async delete(req, res, next) {
    const {doc} = await GeneralServices.findByIdAndDelete({
      _id: req.params._id,
      model: EntitiesModel,
      options: createOptions({extraQuery: req.extraQuery}),
    });
    if (!doc)
      return next(
        GeneralErrorsFactory.notFoundErr({customMessage: 'Entity not found'})
      );

    next(
      GeneralResponsesFactory.dataDeletedSuccessfully({
        data: doc,
        key: 'entity',
      })
    );
  }
};
