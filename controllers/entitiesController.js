const mongoose = require('mongoose');

const {SYSTEM_ROLES} = require('../constants/usersConstants');

const {
  GeneralResponsesFactories,
  GeneralErrorsFactories,
} = require('../factories');

const EntitiesModel = require('../models/EntitiesModel');

const {
  GeneralServices,
  EntitiesServices,
  PermissionsServices,
} = require('../services');
const {createOptions} = require('../utils');

const checkIsRoleAdmin = ({role}) => role === SYSTEM_ROLES.admin.value;

module.exports = class EntitiesController {
  static async create(req, res, next) {
    const {user} = req.extra.jwtToken;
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
      })({req});
      if (error) throw error;

      if (!isAdmin) {
        // if not admin, we need to update permissions because we are using custom permissions for non admins and admins has all permissions
        const {error: permissionUpdateError} =
          await PermissionsServices.updatePermissions({
            _id: permissions,
            entityToUpdate: 'entities',
            updatedValues: {view: entity._id, update: entity._id},
            session,
          })({req});

        if (permissionUpdateError) throw permissionUpdateError;
        await session.commitTransaction();
      }

      next(
        GeneralResponsesFactories.dataSavedSuccessfully({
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
      options: createOptions({
        originalOptions: {includeDeleted: true},
      }),
    })({req});

    if (!success) throw error;
    if (docs) {
      next(
        GeneralResponsesFactories.dataRetrievedSuccessfully({
          data: docs,
          key: 'entities',
        })
      );
    } else {
      throw GeneralErrorsFactories.notFoundErr();
    }
  }

  static async updateManyEntities(req, res, next) {
    const {docs, error, areDocumentsUpdated} =
      await GeneralServices.findAllAndUpdate({
        data: req.body.data,
        model: EntitiesModel,
        options: {},
        query: {
          _id: {
            $in: req.body.ids,
          },
        },
      })({req});

    if (error) throw error;
    if (docs && areDocumentsUpdated)
      next(
        GeneralResponsesFactories.dataUpdatedSuccessfully({
          data: docs,
          key: 'entities',
        })
      );
    else throw GeneralErrorsFactories.notFoundErr();
  }

  static async deleteManyEntities(req, res, next) {
    const {docs, error, areDocumentsDeleted} =
      await GeneralServices.findAllAndDelete({
        model: EntitiesModel,
        options: createOptions({
          originalOptions: {hardDelete: true},
        }),
        query: {
          _id: {$in: req.body.ids},
        },
      })({req});

    if (error) throw error;
    if (docs && areDocumentsDeleted)
      next(
        GeneralResponsesFactories.dataDeletedSuccessfully({
          data: docs,
          key: 'entities',
        })
      );
    else throw GeneralErrorsFactories.notFoundErr();
  }
};
